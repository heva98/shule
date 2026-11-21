import datetime
import re
from decimal import Decimal

from django.test import TestCase

from accounts.models import Role, SchoolSettings
from shule.factories import make_academic_year, make_student, make_subject, make_user

from .models import Exam, ExamType, MarkEntry, SkillName, StudentSkillAssessment
from .report_card import (
    COMPACT_ROW_THRESHOLD, PAGE_BACKGROUND, build_report_context, render_report_card_html,
    render_report_card_pdf,
)


class ReportCardRenderTests(TestCase):
    """The parent-facing PDF report card renders from real data, on one page."""

    def setUp(self):
        settings_obj = SchoolSettings.get_settings()
        settings_obj.school_name = 'Test Academy'
        settings_obj.school_motto = 'Learn, Grow, Excel'
        settings_obj.save()

        self.year = make_academic_year(year=2026)
        self.teacher = make_user(role=Role.TEACHER)
        self.student = make_student(level='STD4')
        self.exam = Exam.objects.create(
            name='Midterm', academic_year=self.year, term='TERM1', quarter='Q1',
            level='STD4', exam_type=ExamType.MIDTERM,
            start_date=datetime.date(2026, 3, 9), end_date=datetime.date(2026, 3, 13),
            created_by=self.teacher,
        )

    def _add_marks(self, count):
        for i in range(count):
            MarkEntry.objects.create(
                exam=self.exam, student=self.student, subject=make_subject(),
                score=Decimal(50 + i), entered_by=self.teacher,
            )

    def _add_skills(self):
        for skill in SkillName.values:
            StudentSkillAssessment.objects.create(
                exam=self.exam, student=self.student, skill=skill, grade='B',
                entered_by=self.teacher,
            )

    def _page_count(self, pdf_bytes):
        # Count page objects (/Type /Page, not /Pages); no PDF reader dependency.
        return len(re.findall(rb'/Type\s*/Page(?![s\w])', pdf_bytes))

    def test_context_carries_new_header_fields(self):
        self._add_marks(3)
        ctx = build_report_context(self.student, self.exam)
        self.assertEqual(ctx['report']['academic_year'], 2026)
        self.assertEqual(ctx['report']['pupil_word'], 'PUPIL')
        self.assertEqual(ctx['school']['motto'], 'L E A R N  •  '
                                                 'G R O W  •  '
                                                 'E X C E L')
        self.assertTrue(PAGE_BACKGROUND.is_file())
        self.assertFalse(ctx['layout']['compact'])

    def test_form_student_wording(self):
        self.student.level = 'FORM2'
        self.student.save()
        self._add_marks(2)
        html = render_report_card_html(self.student, self.exam)
        self.assertIn("STUDENT'S NAME:", html)
        self.assertIn('TOTAL NUMBER OF STUDENTS IN THE CLASS', html)

    def test_primary_card_fits_one_page(self):
        self._add_marks(7)
        self._add_skills()
        self.assertEqual(self._page_count(render_report_card_pdf(self.student, self.exam)), 1)

    def test_many_subjects_use_compact_layout_and_fit_one_page(self):
        self._add_marks(12)
        self._add_skills()
        self.assertGreater(12 + len(SkillName.values), COMPACT_ROW_THRESHOLD)
        ctx = build_report_context(self.student, self.exam)
        self.assertTrue(ctx['layout']['compact'])
        self.assertEqual(self._page_count(render_report_card_pdf(self.student, self.exam)), 1)
