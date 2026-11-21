"""Create ClassTeacherAssignment rows for the current academic year from the
class set on the Staff page (StaffProfile.class_teacher_of_level / _stream).

Until now the Staff page only saved those fields, so class-scoped features
(report card inputs, class performance, class SMS) found no assignment for
class teachers set up through the app. New saves sync automatically
(staff/class_assignment.py); this covers teachers saved before that.
assigned_by is required, so backfilled rows record the teacher themself.
"""
from django.db import migrations


def backfill(apps, schema_editor):
    AcademicYear = apps.get_model('fees', 'AcademicYear')
    StaffProfile = apps.get_model('staff', 'StaffProfile')
    ClassTeacherAssignment = apps.get_model('staff', 'ClassTeacherAssignment')

    year = AcademicYear.objects.filter(is_current=True).first()
    if year is None:
        return
    for profile in StaffProfile.objects.exclude(class_teacher_of_level='').order_by('pk'):
        stream = (profile.class_teacher_of_stream or '').upper()
        if ClassTeacherAssignment.objects.filter(
            level=profile.class_teacher_of_level, stream=stream, academic_year=year,
        ).exists():
            continue  # class already has a teacher (or a row) this year
        if ClassTeacherAssignment.objects.filter(
            teacher=profile, academic_year=year, is_active=True,
        ).exists():
            continue  # teacher already has a class this year
        ClassTeacherAssignment.objects.create(
            teacher=profile, level=profile.class_teacher_of_level, stream=stream,
            academic_year=year, assigned_by_id=profile.user_id,
        )


class Migration(migrations.Migration):

    dependencies = [
        ('staff', '0005_alter_classteacherassignment_stream_and_more'),
        ('fees', '0010_tuition_quarter_breakdown'),
    ]

    operations = [
        migrations.RunPython(backfill, migrations.RunPython.noop),
    ]
