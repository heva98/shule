"""Exercise the 0006 backfill: roll back to 0005, create tuition-era rows,
roll forward, and assert every historical total reconciles.

Rows are built with the historical models that match the rolled-back schema.
The current models (and their signals) expect tables and columns that do not
exist at that point, e.g. students_enrolment.
"""

import datetime

from django.db.migrations.executor import MigrationExecutor
from django.db import connection
from django.test import TransactionTestCase

from accounts.models import Role


class BackfillLegacyLedgerTests(TransactionTestCase):
    migrate_from = [('fees', '0005_fee_ledger')]
    migrate_to = [('fees', '0006_backfill_fee_ledger')]

    def _migrate(self, targets):
        """Migrate to `targets`; return the model registry for that schema."""
        return MigrationExecutor(connection).migrate(targets).apps

    def test_backfill_preserves_totals(self):
        # Models at state 0005: Invoice already has `kind` (default QUARTERLY),
        # InvoiceLine / PaymentAllocation exist but nothing populates them.
        apps = self._migrate(self.migrate_from)
        Invoice = apps.get_model('fees', 'Invoice')
        Payment = apps.get_model('fees', 'Payment')

        year = apps.get_model('fees', 'AcademicYear').objects.create(
            year=2026, is_current=True,
        )
        student = apps.get_model('students', 'Student').objects.create(
            student_id='TST-MIG-1', first_name='Legacy', last_name='Test',
            gender='M', level='STD4', date_of_birth=datetime.date(2012, 1, 1),
        )
        bursar = apps.get_model('accounts', 'User').objects.create(
            email='bursar-migration@example.com', role=Role.BURSAR,
        )

        paid_inv = Invoice.objects.create(
            student=student, academic_year=year, kind='QUARTERLY',
            term='TERM1', quarter='Q1', amount_due=300000, amount_paid=120000,
            status='PARTIAL', due_date=datetime.date(2026, 3, 1),
        )
        Payment.objects.create(
            invoice=paid_inv, amount=100000, payment_method='CASH',
            paid_at=datetime.datetime(2026, 2, 1, 10, 0, tzinfo=datetime.timezone.utc), received_by=bursar,
            receipt_number='RCP-2026-00001',
        )
        Payment.objects.create(
            invoice=paid_inv, amount=20000, payment_method='CASH',
            paid_at=datetime.datetime(2026, 2, 15, 10, 0, tzinfo=datetime.timezone.utc), received_by=bursar,
            receipt_number='RCP-2026-00002',
        )
        unpaid_inv = Invoice.objects.create(
            student=student, academic_year=year, kind='QUARTERLY',
            term='TERM2', quarter='Q3', amount_due=50000, amount_paid=0,
            status='UNPAID', due_date=datetime.date(2026, 8, 1),
        )

        apps = self._migrate(self.migrate_to)
        Payment = apps.get_model('fees', 'Payment')
        InvoiceLine = apps.get_model('fees', 'InvoiceLine')
        PaymentAllocation = apps.get_model('fees', 'PaymentAllocation')

        paid_line = InvoiceLine.objects.get(invoice_id=paid_inv.pk)
        self.assertEqual(paid_line.category, 'TUITION')
        self.assertTrue(paid_line.is_legacy)
        self.assertEqual(paid_line.amount, 300000)
        self.assertEqual(paid_line.amount_allocated, 120000)
        self.assertEqual(paid_line.status, 'PARTIAL')

        self.assertEqual(
            PaymentAllocation.objects.filter(invoice_line=paid_line).count(), 2
        )
        self.assertEqual(
            sum(a.amount for a in PaymentAllocation.objects.filter(invoice_line=paid_line)),
            120000,
        )

        unpaid_line = InvoiceLine.objects.get(invoice_id=unpaid_inv.pk)
        self.assertEqual(unpaid_line.status, 'UNPAID')
        self.assertEqual(unpaid_line.amount_allocated, 0)

        self.assertEqual(Payment.objects.count(), 2)
        for pay in Payment.objects.all():
            self.assertEqual(pay.student_id, student.id)

    def tearDown(self):
        # Restore every app to its latest migration for the rest of the suite.
        # Rolling fees back also unapplies other apps' migrations that depend
        # on later fees migrations (e.g. students.0007_enrolment), so
        # re-applying only the fees leaf would leave those tables missing.
        from django.db.migrations.loader import MigrationLoader

        self._migrate(MigrationLoader(connection).graph.leaf_nodes())
