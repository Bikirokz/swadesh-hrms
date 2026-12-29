import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for WeekoffApi
void main() {
  final instance = HrmsApiClient().getWeekoffApi();

  group(WeekoffApi, () {
    // Cancel own pending week-off swap request
    //
    //Future weekoffControllerCancel(String id) async
    test('test weekoffControllerCancel', () async {
      // TODO
    });

    // Submit a week-off swap request (single-step HR approval)
    //
    //Future weekoffControllerCreate(CreateWeekoffRequestDto createWeekoffRequestDto) async
    test('test weekoffControllerCreate', () async {
      // TODO
    });

    // Get week-off swap context (baseline off day, notice, day eligibility) for a Mon–Sun week
    //
    //Future weekoffControllerGetContext() async
    test('test weekoffControllerGetContext', () async {
      // TODO
    });

    // List own week-off swap requests (HR/Admin may pass scope=all)
    //
    //Future weekoffControllerList() async
    test('test weekoffControllerList', () async {
      // TODO
    });

    // List pending week-off approvals for caller (HR/Admin)
    //
    //Future weekoffControllerListApprovals() async
    test('test weekoffControllerListApprovals', () async {
      // TODO
    });

    // Revoke approved week-off swap (HR/Admin only)
    //
    //Future weekoffControllerRevoke(String id, RevokeWeekoffDto revokeWeekoffDto) async
    test('test weekoffControllerRevoke', () async {
      // TODO
    });

  });
}
