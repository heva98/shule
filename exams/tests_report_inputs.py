import datetime
from decimal import Decimal

from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from accounts.models import Role
from shule.factories import (
    make_academic_year, make_staff, make_stream, make_student, make_subject, make_user,
)
from staff.models import ClassTeacherAssignment

from .models import Exam, ExamType, MarkEntry, ReportCardRemark, StudentSkillAssessment
from .report_card import build_report_context


@override_settings(ENABLED_MODULES=['exams', 'reports'], LICENSED_MODULES=None)
class ReportInputsTests(TestCase):
    """The class teacher fills skills & conduct and their remark for their own
    class only; academic and head teacher remarks belong to those roles."""

    def setUp(self):
        self.year = make_academic_year(year=2026)
        make_stream('A')
        make_stream('B')
        self.class_teacher = make_staff(role=Role.CLASS_TEACHER)
        self.other_teacher = make_staff(role=Role.CLASS_TEACHER)
        admin = make_user(role=Role.HEADTEACHER)
        for staff, stream in ((self.class_teacher, 'A'), (self.other_teacher, 'B')):
            ClassTeacherAssignment.objects.create(
                teacher=staff, level='STD4', stream=stream, academic_year=self.year,
                assigned_by=admin,
            )
        self.exam = Exam.objects.create(
            name='Midterm', academic_year=self.year, term='TERM1', quarter='Q1',
            level='STD4', exam_type=ExamType.MIDTERM,
            start_date=datetime.date(2026, 3, 9), end_date=datetime.date(2026, 3, 13),
            created_by=admin,
        )
        self.pupil_a = make_student(level='STD4', stream='A', first_name='Amani')
        self.pupil_b = make_student(level='STD4', stream='B', first_name='Baraka')
        self.url = f'/api/exams/{self.exam.id}/report-inputs/'

    def _client(self, user):
        client = APIClient()
        client.force_authenticate(user=user)
        return client

    def _post(self, user, rows, **extra):
        return self._client(user).post(self.url, {'students': rows, **extra}, format='json')

    # ── Reading ──────────────────────────────────────────────────────────────

    def test_class_teacher_sees_only_own_stream(self):
        resp = self._client(self.class_teacher.user).get(self.url)
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data['stream'], 'A')
        self.assertEqual([s['public_id'] for s in resp.data['students']], [str(self.pupil_a.public_id)])
        self.assertEqual(resp.data['permissions'], {
            'skills': True, 'class_teacher': True, 'academic': False, 'head_teacher': False,
        })
        self.assertEqual(len(resp.data['skills']), 6)

    def test_class_teacher_cannot_switch_stream(self):
        resp = self._client(self.class_teacher.user).get(self.url, {'stream': 'B'})
        self.assertEqual([s['public_id'] for s in resp.data['students']], [str(self.pupil_a.public_id)])

    def test_teacher_without_class_is_refused(self):
        resp = self._client(make_staff(role=Role.SUBJECT_TEACHER).user).get(self.url)
        self.assertEqual(resp.status_code, 403)

    def test_parent_is_refused(self):
        resp = self._client(make_user(role=Role.PARENT)).get(self.url)
        self.assertEqual(resp.status_code, 403)

    def test_headteacher_picks_stream(self):
        resp = self._client(make_user(role=Role.HEADTEACHER)).get(self.url, {'stream': 'B'})
        self.assertEqual(resp.status_code, 200)
        self.assertEqual([s['public_id'] for s in resp.data['students']], [str(self.pupil_b.public_id)])
        self.assertTrue(resp.data['permissions']['head_teacher'])
        self.assertFalse(resp.data['permissions']['skills'])

    # ── Skills ───────────────────────────────────────────────────────────────

    def test_class_teacher_saves_skills_marks_decide_grade(self):
        resp = self._post(self.class_teacher.user, [{
            'public_id': str(self.pupil_a.public_id),
            'skills': {
                'CREATIVITY': {'grade': 'b'},
                'SPEAKING_SKILLS': {'marks': 74, 'grade': 'E'},  # marks win -> B
            },
        }])
        self.assertEqual(resp.status_code, 200, resp.data)
        rows = {s.skill: s for s in StudentSkillAssessment.objects.filter(student=self.pupil_a)}
        self.assertEqual(rows['CREATIVITY'].grade, 'B')
        self.assertIsNone(rows['CREATIVITY'].marks)
        self.assertEqual((rows['SPEAKING_SKILLS'].marks, rows['SPEAKING_SKILLS'].grade), (74, 'B'))
        self.assertEqual(rows['SPEAKING_SKILLS'].entered_by, self.class_teacher.user)

    def test_clearing_a_skill_deletes_it(self):
        self._post(self.class_teacher.user, [{
            'public_id': str(self.pupil_a.public_id), 'skills': {'SPORT': {'grade': 'A'}},
        }])
        self._post(self.class_teacher.user, [{
            'public_id': str(self.pupil_a.public_id), 'skills': {'SPORT': {'grade': '', 'marks': ''}},
        }])
        self.assertFalse(StudentSkillAssessment.objects.filter(student=self.pupil_a).exists())

    def test_invalid_grade_and_marks_rejected(self):
        for value in ({'grade': 'F'}, {'marks': 101}, {'marks': 'abc'}):
            resp = self._post(self.class_teacher.user, [{
                'public_id': str(self.pupil_a.public_id), 'skills': {'SPORT': value},
            }])
            self.assertEqual(resp.status_code, 400, value)
        self.assertFalse(StudentSkillAssessment.objects.exists())

    def test_class_teacher_cannot_write_other_class(self):
        resp = self._post(self.class_teacher.user, [{
            'public_id': str(self.pupil_b.public_id), 'skills': {'SPORT': {'grade': 'A'}},
        }])
        self.assertEqual(resp.status_code, 400)
        self.assertFalse(StudentSkillAssessment.objects.exists())

    def test_headteacher_cannot_enter_skills(self):
        resp = self._post(make_user(role=Role.HEADTEACHER), [{
            'public_id': str(self.pupil_a.public_id), 'skills': {'SPORT': {'grade': 'A'}},
        }], stream='A')
        self.assertEqual(resp.status_code, 403)

    def test_old_skill_endpoint_is_read_only(self):
        resp = self._client(self.class_teacher.user).post('/api/exams/skill-assessments/', {
            'exam': self.exam.id, 'student': self.pupil_b.pk, 'skill': 'SPORT', 'grade': 'A',
        }, format='json')
        self.assertEqual(resp.status_code, 405)

    # ── Remarks ──────────────────────────────────────────────────────────────

    def test_each_role_writes_only_its_remark(self):
        pid = str(self.pupil_a.public_id)
        academic = make_user(role=Role.ACADEMIC_TEACHER, full_name='Peter Kimaro')
        head = make_user(role=Role.HEADTEACHER)

        self.assertEqual(self._post(self.class_teacher.user, [
            {'public_id': pid, 'class_teacher_text': 'Hardworking pupil.'}]).status_code, 200)
        self.assertEqual(self._post(academic, [
            {'public_id': pid, 'academic_text': 'Good performance.'}], stream='A').status_code, 200)
        self.assertEqual(self._post(head, [
            {'public_id': pid, 'head_teacher_text': 'Well done.'}], stream='A').status_code, 200)
        # crossing over is refused
        self.assertEqual(self._post(academic, [
            {'public_id': pid, 'head_teacher_text': 'x'}], stream='A').status_code, 403)
        self.assertEqual(self._post(self.class_teacher.user, [
            {'public_id': pid, 'academic_text': 'x'}]).status_code, 403)

        remark = ReportCardRemark.objects.get(exam=self.exam, student=self.pupil_a)
        self.assertEqual(remark.class_teacher_text, 'Hardworking pupil.')
        self.assertEqual(remark.class_teacher_name, self.class_teacher.user.full_name)
        self.assertIsNotNone(remark.class_teacher_date)
        self.assertEqual(remark.academic_text, 'Good performance.')
        self.assertEqual(remark.academic_name, 'Peter Kimaro')
        self.assertEqual(remark.head_teacher_text, 'Well done.')
        self.assertIsNotNone(remark.head_teacher_date)

    def test_old_remark_endpoint_is_read_only(self):
        resp = self._client(self.class_teacher.user).post('/api/exams/report-remarks/', {
            'exam': self.exam.id, 'student': self.pupil_b.pk, 'head_teacher_text': 'x',
        }, format='json')
        self.assertEqual(resp.status_code, 405)

    # ── End to end: what was entered reaches the report card ─────────────────

    def test_inputs_flow_into_report_card(self):
        MarkEntry.objects.create(
            exam=self.exam, student=self.pupil_a, subject=make_subject(name='Kiswahili'),
            score=Decimal('88'), entered_by=self.class_teacher.user,
        )
        self._post(self.class_teacher.user, [{
            'public_id': str(self.pupil_a.public_id),
            'skills': {'DISCIPLINE': {'grade': 'A'}, 'WRITING_SKILLS': {'marks': 69}},
            'class_teacher_text': 'Keep it up.',
        }])
        ctx = build_report_context(self.pupil_a, self.exam)
        skills = {s['name']: s for s in ctx['skills']}
        self.assertEqual(skills['Discipline']['grade'], 'A')
        self.assertEqual((skills['Writing Skills']['marks'], skills['Writing Skills']['grade']), (69, 'B'))
        self.assertEqual(ctx['remarks']['class_teacher']['text'], 'Keep it up.')
        self.assertEqual(ctx['remarks']['class_teacher']['name'], self.class_teacher.user.full_name)
        self.assertEqual(ctx['pupil']['class_name'], 'Standard 4 A')
