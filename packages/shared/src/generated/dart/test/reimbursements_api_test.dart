import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for ReimbursementsApi
void main() {
  final instance = HrmsApiClient().getReimbursementsApi();

  group(ReimbursementsApi, () {
    // Add line item with bill file to DRAFT claim
    //
    //Future reimbursementControllerAddItem(String id, AddReimbursementItemDto addReimbursementItemDto) async
    test('test reimbursementControllerAddItem', () async {
      // TODO
    });

    // Cancel own DRAFT or pending claim
    //
    //Future reimbursementControllerCancel(String id) async
    test('test reimbursementControllerCancel', () async {
      // TODO
    });

    // Create DRAFT reimbursement claim (RB-YYYYMM-####)
    //
    //Future reimbursementControllerCreateDraft(CreateReimbursementDto createReimbursementDto) async
    test('test reimbursementControllerCreateDraft', () async {
      // TODO
    });

    // Get short-lived signed URL for claim item bill
    //
    //Future reimbursementControllerGetBillUrl(String itemId, String id) async
    test('test reimbursementControllerGetBillUrl', () async {
      // TODO
    });

    // Get claim detail with items and duplicate-bill flags
    //
    //Future reimbursementControllerGetDetail(String id) async
    test('test reimbursementControllerGetDetail', () async {
      // TODO
    });

    // List claims (mine, team for Manager, all for HR/Admin)
    //
    //Future reimbursementControllerList() async
    test('test reimbursementControllerList', () async {
      // TODO
    });

    // Mark single APPROVED claim PAID (HR/Admin, not in payroll)
    //
    //Future reimbursementControllerMarkPaid(String id, MarkPaidDto markPaidDto) async
    test('test reimbursementControllerMarkPaid', () async {
      // TODO
    });

    // Bulk mark APPROVED claims PAID (HR/Admin, atomic)
    //
    //Future reimbursementControllerMarkPaidBulk(MarkPaidBulkDto markPaidBulkDto) async
    test('test reimbursementControllerMarkPaidBulk', () async {
      // TODO
    });

    // Remove line item from DRAFT claim
    //
    //Future reimbursementControllerRemoveItem(String itemId, String id) async
    test('test reimbursementControllerRemoveItem', () async {
      // TODO
    });

    // Submit DRAFT claim for Manager -> Admin approval
    //
    //Future reimbursementControllerSubmit(String id) async
    test('test reimbursementControllerSubmit', () async {
      // TODO
    });

    // Adjust item approved amount (mandatory remark on reduction)
    //
    //Future reimbursementControllerUpdateApprovedAmount(String itemId, String id, UpdateApprovedAmountDto updateApprovedAmountDto) async
    test('test reimbursementControllerUpdateApprovedAmount', () async {
      // TODO
    });

  });
}
