import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for PayrollApi
void main() {
  final instance = HrmsApiClient().getPayrollApi();

  group(PayrollApi, () {
    // Create EARNING, DEDUCTION, or PAID_DAYS adjustment (HR only, OQ-12 Option A)
    //
    //Future payrollControllerCreateAdjustment(CreatePayrollAdjustmentDto createPayrollAdjustmentDto) async
    test('test payrollControllerCreateAdjustment', () async {
      // TODO
    });

    // Create DRAFT payroll run for month/year (HR only)
    //
    //Future payrollControllerCreateRun(CreatePayrollRunDto createPayrollRunDto) async
    test('test payrollControllerCreateRun', () async {
      // TODO
    });

    // Dismiss/soft-delete unapplied adjustment with reason (HR only)
    //
    //Future payrollControllerDeleteAdjustment(String id, DeletePayrollAdjustmentDto deletePayrollAdjustmentDto) async
    test('test payrollControllerDeleteAdjustment', () async {
      // TODO
    });

    // Get signed download URL for payout export (HR only)
    //
    //Future payrollControllerDownloadPayoutExport(String exportId, String id) async
    test('test payrollControllerDownloadPayoutExport', () async {
      // TODO
    });

    // Generate validated bank payout CSV export (HR only)
    //
    //Future payrollControllerGeneratePayoutSheet(String id, GeneratePayoutSheetDto generatePayoutSheetDto) async
    test('test payrollControllerGeneratePayoutSheet', () async {
      // TODO
    });

    // Get payroll run and items (HR only)
    //
    //Future payrollControllerGetRun(String id) async
    test('test payrollControllerGetRun', () async {
      // TODO
    });

    // Run pre-lock validation checks (HR only)
    //
    //Future payrollControllerGetRunChecks(String id) async
    test('test payrollControllerGetRunChecks', () async {
      // TODO
    });

    // List payroll adjustments and unresolved markers (HR only)
    //
    //Future payrollControllerListAdjustments() async
    test('test payrollControllerListAdjustments', () async {
      // TODO
    });

    // List payout exports for run (HR only)
    //
    //Future payrollControllerListPayoutExports(String id) async
    test('test payrollControllerListPayoutExports', () async {
      // TODO
    });

    // List payroll runs (HR only)
    //
    //Future payrollControllerListRuns() async
    test('test payrollControllerListRuns', () async {
      // TODO
    });

    // Atomically lock payroll run with snapshots and adjustments (HR only)
    //
    //Future payrollControllerLockRun(String id, LockPayrollRunDto lockPayrollRunDto) async
    test('test payrollControllerLockRun', () async {
      // TODO
    });

    // Mark eligible positive-net payroll items PAID and cascade reimbursements (HR only)
    //
    //Future payrollControllerMarkPaid(String id, MarkPayrollPaidDto markPayrollPaidDto) async
    test('test payrollControllerMarkPaid', () async {
      // TODO
    });

    // Recalculate DRAFT payroll run (HR only)
    //
    //Future payrollControllerRecalculateRun(String id) async
    test('test payrollControllerRecalculateRun', () async {
      // TODO
    });

    // Update unapplied adjustment or resolve 0-delta marker (HR only)
    //
    //Future payrollControllerUpdateAdjustment(String id, UpdatePayrollAdjustmentDto updatePayrollAdjustmentDto) async
    test('test payrollControllerUpdateAdjustment', () async {
      // TODO
    });

    // Update DRAFT payroll item deductions (HR only)
    //
    //Future payrollControllerUpdateItem(String id, UpdatePayrollItemDto updatePayrollItemDto) async
    test('test payrollControllerUpdateItem', () async {
      // TODO
    });

  });
}
