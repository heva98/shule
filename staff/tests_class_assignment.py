import datetime

from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from accounts.models import Role
from exams.models import Exam, ExamType
from shule.factories import make_academic_year, make_staff, make_stream, make_user

from .models import ClassTeacherAssignment


@override_settings(ENABLED_MODULES=['exams', 'reports'], LICENSED_MODULES=None)
class StaffFormSyncsClassAssignmentTests(TestCase):
    """Setting a teacher's class on the Staff page creates the
    ClassTeacherAssignment that class-scoped features read."""

    def setUp(self):
        self.year = make_academic_year(year=2026, is_current=True)
        make_stream('A')
        make_stream('B')
        self.head = make_user(role=Role.HEADTEACHER)
        self.client = APIClient()
        self.client.force_authenticate(user=self.head)

    def _set_class(self, staff, level, stream):
        return self.client.patch(
            f'/api/staff/{staff.pk}/',
            {'class_teacher_of_level': level, 'class_teacher_of_stream': stream},
            format='json',
        )

    def _active(self, staff):
        return list(
            ClassTeacherAssignment.objects.filter(teacher=staff, is_active=True)
            .values_list('level', 'stream', 'academic_year__year')
        )

    def test_setting_class_creates_assignment(self):
        teacher = make_staff(role=Role.CLASS_TEACHER)
        resp = self._set_class(teacher, 'STD4', 'a')
        self.assertEqual(resp.status_code, 200, resp.data)
        self.assertEqual(self._active(teacher), [('STD4', 'A', 2026)])
        self.assertEqual(ClassTeacherAssignment.objects.get(teacher=teacher).assigned_by, self.head)

    def test_changing_class_moves_assignment(self):
        teacher = make_staff(role=Role.CLASS_TEACHER)
        self._set_class(teacher, 'STD4', 'A')
        self._set_class(teacher, 'STD5', 'B')
        self.assertEqual(self._active(teacher), [('STD5', 'B', 2026)])

    def test_clearing_class_deactivates_assignment(self):
        teacher = make_staff(role=Role.CLASS_TEACHER)
        self._set_class(teacher, 'STD4', 'A')
        self._set_class(teacher, '', '')
        self.assertEqual(self._active(teacher), [])

    def test_class_with_a_teacher_is_refused(self):
        first, second = make_staff(role=Role.CLASS_TEACHER), make_staff(role=Role.CLASS_TEACHER)
        self._set_class(first, 'STD4', 'A')
        resp = self._set_class(second, 'STD4', 'A')
        self.assertEqual(resp.status_code, 400)
        self.assertIn('already has a class teacher', str(resp.data))
        self.assertEqual(self._active(second), [])

    def test_freed_class_can_be_reassigned(self):
        first, second = make_staff(role=Role.CLASS_TEACHER), make_staff(role=Role.CLASS_TEACHER)
        self._set_class(first, 'STD4', 'A')
        self._set_class(first, '', '')
        resp = self._set_class(second, 'STD4', 'A')
        self.assertEqual(resp.status_code, 200, resp.data)
        self.assertEqual(self._active(second), [('STD4', 'A', 2026)])

    def test_teacher_set_on_staff_page_can_fill_report_cards(self):
        teacher = make_staff(role=Role.CLASS_TEACHER)
        self._set_class(teacher, 'STD4', 'A')
        exam = Exam.objects.create(
            name='Midterm', academic_year=self.year, term='TERM1', quarter='Q1', level='STD4',
            exam_type=ExamType.MIDTERM, start_date=datetime.date(2026, 3, 9),
            end_date=datetime.date(2026, 3, 13), created_by=self.head,
        )
        client = APIClient()
        client.force_authenticate(user=teacher.user)
        resp = client.get(f'/api/exams/{exam.id}/report-inputs/')
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(resp.data['permissions']['skills'])
        self.assertEqual(resp.data['stream'], 'A')
