"""Report-card inputs that aren't subject marks: the skills & conduct grades
and the three remark sections. One class (exam level + stream) at a time.

Who fills what (enforced here, not just in the UI):
  - skills & conduct, class teacher remark -> the class teacher assigned to
    that class (ClassTeacherAssignment for the exam's academic year)
  - academic remark                        -> ACADEMIC_TEACHER
  - head teacher remark                    -> HEADTEACHER
  - OWNER may view, not edit.
The remark's name and date are stamped from whoever saves it.
"""
from __future__ import annotations

from django.db import transaction
from django.db.models import Avg
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import Role
from students.models import Student, StudentStatus

from .models import Exam, MarkEntry, ReportCardRemark, SkillName, StudentSkillAssessment
from .report_card import REPORT_GRADE_BANDS, report_grade

VALID_GRADES = {band['grade'] for band in REPORT_GRADE_BANDS}

# remark section -> (text field, name field, date field)
REMARK_FIELDS = {
    'class_teacher': ('class_teacher_text', 'class_teacher_name', 'class_teacher_date'),
    'academic': ('academic_text', 'academic_name', 'academic_date'),
    'head_teacher': ('head_teacher_text', None, 'head_teacher_date'),
}

VIEW_ROLES = {Role.OWNER, Role.HEADTEACHER, Role.ACADEMIC_TEACHER}


def class_teacher_assignment(user, exam: Exam):
    """The user's active class-teacher assignment for this exam's level and
    academic year (respecting the exam's stream, if it has one), or None."""
    from staff.models import ClassTeacherAssignment

    qs = ClassTeacherAssignment.objects.filter(
        teacher__user=user,
        academic_year=exam.academic_year,
        level=exam.level,
        is_active=True,
    )
    if exam.stream:
        qs = qs.filter(stream=exam.stream)
    return qs.first()


def resolve_scope(user, exam: Exam, requested_stream: str | None):
    """Returns (stream, permissions) for this user on this exam's class.
    A class teacher is pinned to their own stream; senior staff pick one
    (default: the exam's stream; blank = every stream of the level)."""
    assignment = class_teacher_assignment(user, exam)
    if assignment:
        stream = assignment.stream
    elif user.role in VIEW_ROLES:
        stream = (requested_stream if requested_stream is not None else exam.stream) or ''
        if exam.stream and stream and stream.upper() != exam.stream.upper():
            raise ValidationError({'stream': f'This exam is for stream {exam.stream} only.'})
    else:
        raise PermissionDenied('Only the class teacher of this class can fill its report cards.')

    permissions = {
        'skills': assignment is not None,
        'class_teacher': assignment is not None,
        'academic': user.role == Role.ACADEMIC_TEACHER,
        'head_teacher': user.role == Role.HEADTEACHER,
    }
    return (stream or '').upper(), permissions


def class_students(exam: Exam, stream: str):
    qs = Student.objects.filter(level=exam.level, status=StudentStatus.ACTIVE)
    if stream:
        qs = qs.filter(stream=stream)
    return qs.order_by('first_name', 'last_name')


def build_sheet(user, exam: Exam, requested_stream: str | None) -> dict:
    stream, permissions = resolve_scope(user, exam, requested_stream)
    students = list(class_students(exam, stream))
    ids = [s.pk for s in students]

    skills_by_student = {}
    for row in StudentSkillAssessment.objects.filter(exam=exam, student_id__in=ids):
        skills_by_student.setdefault(row.student_id, {})[row.skill] = {
            'marks': row.marks, 'grade': row.grade, 'remarks': row.remarks,
        }
    remarks_by_student = {
        r.student_id: r for r in ReportCardRemark.objects.filter(exam=exam, student_id__in=ids)
    }
    averages = {
        row['student_id']: row['avg']
        for row in MarkEntry.objects.filter(exam=exam, student_id__in=ids)
        .values('student_id').annotate(avg=Avg('score'))
    }

    def remark_payload(remark):
        out = {}
        for section, (text_f, name_f, date_f) in REMARK_FIELDS.items():
            out[section] = {
                'text': getattr(remark, text_f) if remark else '',
                'name': (getattr(remark, name_f) if name_f else '') if remark else '',
                'date': getattr(remark, date_f) if remark else None,
            }
        return out

    return {
        'exam': {
            'id': exam.id, 'name': exam.name, 'level': exam.level,
            'level_display': exam.get_level_display(), 'stream': exam.stream,
        },
        'stream': stream,
        'permissions': permissions,
        'skills': [{'code': code, 'label': label} for code, label in SkillName.choices],
        'grade_bands': REPORT_GRADE_BANDS,
        'students': [
            {
                'public_id': str(s.public_id),
                'student_id': s.student_id,
                'full_name': s.full_name,
                'stream': s.stream,
                'average': round(averages[s.pk], 2) if s.pk in averages else None,
                'skills': skills_by_student.get(s.pk, {}),
                'remarks': remark_payload(remarks_by_student.get(s.pk)),
            }
            for s in students
        ],
    }


def _clean_skill(code, value):
    """-> (marks, grade) or None to clear. Marks (0-100) decide the grade;
    without marks the teacher's grade (A-E) is used."""
    if code not in SkillName.values:
        raise ValidationError({'skills': f'Unknown skill {code!r}.'})
    value = value or {}
    marks = value.get('marks')
    grade = (value.get('grade') or '').strip().upper()
    if marks in ('', None):
        marks = None
    else:
        try:
            marks = int(marks)
        except (TypeError, ValueError):
            raise ValidationError({'skills': f'{code}: marks must be a whole number.'})
        if not 0 <= marks <= 100:
            raise ValidationError({'skills': f'{code}: marks must be between 0 and 100.'})
        grade = report_grade(marks)
    if marks is None and not grade:
        return None
    if grade not in VALID_GRADES:
        raise ValidationError({'skills': f'{code}: grade must be one of {", ".join(sorted(VALID_GRADES))}.'})
    return marks, grade


def save_sheet(user, exam: Exam, payload: dict) -> int:
    """Applies the rows in payload['students']; returns how many students
    were saved. Rejects (403) any section the user isn't allowed to fill."""
    stream, permissions = resolve_scope(user, exam, payload.get('stream'))
    rows = payload.get('students')
    if not isinstance(rows, list) or not rows:
        raise ValidationError({'students': 'Provide at least one student row.'})

    in_class = {str(s.public_id): s for s in class_students(exam, stream)}
    today = timezone.localdate()

    with transaction.atomic():
        for row in rows:
            student = in_class.get(str(row.get('public_id')))
            if student is None:
                raise ValidationError({'students': 'A student in the request is not in this class.'})

            if 'skills' in row:
                if not permissions['skills']:
                    raise PermissionDenied('Only the class teacher can enter skills and conduct.')
                for code, value in (row['skills'] or {}).items():
                    cleaned = _clean_skill(code, value)
                    if cleaned is None:
                        StudentSkillAssessment.objects.filter(
                            exam=exam, student=student, skill=code,
                        ).delete()
                        continue
                    marks, grade = cleaned
                    StudentSkillAssessment.objects.update_or_create(
                        exam=exam, student=student, skill=code,
                        defaults={'marks': marks, 'grade': grade, 'entered_by': user},
                    )

            sections = [s for s in REMARK_FIELDS if f'{s}_text' in row]
            if not sections:
                continue
            remark = (
                ReportCardRemark.objects.select_for_update()
                .filter(exam=exam, student=student).first()
                or ReportCardRemark(exam=exam, student=student)
            )
            for section in sections:
                if not permissions[section]:
                    raise PermissionDenied(f'You cannot write the {section.replace("_", " ")} remark.')
                text_f, name_f, date_f = REMARK_FIELDS[section]
                text = (row.get(f'{section}_text') or '').strip()
                setattr(remark, text_f, text)
                setattr(remark, date_f, today if text else None)
                if name_f:
                    setattr(remark, name_f, user.full_name if text else '')
            remark.updated_by = user
            remark.save()
    return len(rows)
