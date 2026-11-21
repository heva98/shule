"""Keeps ClassTeacherAssignment in step with the staff form.

The Staff page sets a teacher's class through StaffProfile.class_teacher_of_level
/ class_teacher_of_stream, but everything that scopes a class teacher to their
class (report card inputs, class performance, analytics, class SMS) reads
ClassTeacherAssignment. Saving the form therefore writes the assignment for the
current academic year here.
"""
from rest_framework.exceptions import ValidationError

from .models import ClassTeacherAssignment


def current_year():
    from fees.models import AcademicYear
    return AcademicYear.objects.filter(is_current=True).first()


def check_class_free(level, stream, profile=None):
    """Raise if (level, stream) already has another active class teacher this year."""
    year = current_year()
    if not level or year is None:
        return
    qs = ClassTeacherAssignment.objects.filter(
        level=level, stream=(stream or '').upper(), academic_year=year, is_active=True,
    ).select_related('teacher__user')
    if profile is not None and profile.pk:
        qs = qs.exclude(teacher=profile)
    holder = qs.first()
    if holder:
        label = f'{level}{(" " + stream.upper()) if stream else ""}'
        raise ValidationError({
            'class_teacher_of_level': (
                f'{label} already has a class teacher ({holder.teacher.user.full_name}) '
                f'for {year}. Remove them first.'
            ),
        })


def sync_class_assignment(profile, assigned_by):
    """Make the profile's current-year assignment match its class_teacher_of_* fields."""
    year = current_year()
    if year is None:
        return
    level = profile.class_teacher_of_level
    stream = (profile.class_teacher_of_stream or '').upper()

    mine = ClassTeacherAssignment.objects.filter(teacher=profile, academic_year=year, is_active=True)
    if not level:
        mine.update(is_active=False)
        return
    mine.exclude(level=level, stream=stream).update(is_active=False)

    # (level, stream, year) is unique even for inactive rows, so reuse one.
    row = ClassTeacherAssignment.objects.filter(level=level, stream=stream, academic_year=year).first()
    if row is None:
        ClassTeacherAssignment.objects.create(
            teacher=profile, level=level, stream=stream, academic_year=year, assigned_by=assigned_by,
        )
    elif row.teacher_id != profile.pk or not row.is_active:
        row.teacher = profile
        row.is_active = True
        row.assigned_by = assigned_by
        row.save(update_fields=['teacher', 'is_active', 'assigned_by'])
