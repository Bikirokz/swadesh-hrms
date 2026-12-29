import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for LeaveApi
void main() {
  final instance = HrmsApiClient().getLeaveApi();

  group(LeaveApi, () {
    // Manually adjust leave balance (HR/Admin only)
    //
    //Future leaveControllerAdjustBalance(AdjustLeaveBalanceDto adjustLeaveBalanceDto) async
    test('test leaveControllerAdjustBalance', () async {
      // TODO
    });

    // Leave calendar (HR/Admin all; Manager team; no reasons/attachments)
    //
    //Future leaveControllerCalendar() async
    test('test leaveControllerCalendar', () async {
      // TODO
    });

    // Cancel own pending leave request
    //
    //Future leaveControllerCancel(String id) async
    test('test leaveControllerCancel', () async {
      // TODO
    });

    // Apply for leave (cross-year split & balance locked)
    //
    //Future leaveControllerCreateRequest(CreateLeaveRequestDto createLeaveRequestDto) async
    test('test leaveControllerCreateRequest', () async {
      // TODO
    });

    // Create leave type (HR/Admin only)
    //
    //Future leaveControllerCreateType(CreateLeaveTypeDto createLeaveTypeDto) async
    test('test leaveControllerCreateType', () async {
      // TODO
    });

    // Soft-delete leave type (HR/Admin only)
    //
    //Future leaveControllerDeleteType(String id) async
    test('test leaveControllerDeleteType', () async {
      // TODO
    });

    // Get leave balances for self (or user_id for HR/Admin)
    //
    //Future leaveControllerGetBalance() async
    test('test leaveControllerGetBalance', () async {
      // TODO
    });

    // List pending leave approvals for caller
    //
    //Future leaveControllerListApprovals() async
    test('test leaveControllerListApprovals', () async {
      // TODO
    });

    // List own leave requests with current approver and age
    //
    //Future leaveControllerListMine() async
    test('test leaveControllerListMine', () async {
      // TODO
    });

    // List active leave types
    //
    //Future leaveControllerListTypes() async
    test('test leaveControllerListTypes', () async {
      // TODO
    });

    // Revoke approved future leave (HR/Admin only)
    //
    //Future leaveControllerRevoke(String id, RevokeLeaveDto revokeLeaveDto) async
    test('test leaveControllerRevoke', () async {
      // TODO
    });

    // Update leave type (HR/Admin only)
    //
    //Future leaveControllerUpdateType(String id, UpdateLeaveTypeDto updateLeaveTypeDto) async
    test('test leaveControllerUpdateType', () async {
      // TODO
    });

  });
}
