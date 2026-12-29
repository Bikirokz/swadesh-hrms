import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for AttendanceApi
void main() {
  final instance = HrmsApiClient().getAttendanceApi();

  group(AttendanceApi, () {
    // Geofenced, server-time check-in
    //
    //Future<AttendanceRecordDto> attendanceControllerCheckIn(PunchDto punchDto) async
    test('test attendanceControllerCheckIn', () async {
      // TODO
    });

    // Geofenced, server-time check-out
    //
    //Future<AttendanceRecordDto> attendanceControllerCheckOut(PunchDto punchDto) async
    test('test attendanceControllerCheckOut', () async {
      // TODO
    });

    // HR/Admin direct attendance correction (reason mandatory)
    //
    //Future attendanceControllerCorrect(String id, CorrectAttendanceDto correctAttendanceDto) async
    test('test attendanceControllerCorrect', () async {
      // TODO
    });

    // Get own monthly attendance summary
    //
    //Future<AttendanceSummaryDto> attendanceControllerGetSummary() async
    test('test attendanceControllerGetSummary', () async {
      // TODO
    });

    // Get own today attendance status and allowed locations
    //
    //Future attendanceControllerGetToday() async
    test('test attendanceControllerGetToday', () async {
      // TODO
    });

    // List own attendance records for a date range
    //
    //Future attendanceControllerListOwn() async
    test('test attendanceControllerListOwn', () async {
      // TODO
    });

    // List team attendance (Manager direct reports only; HR/Admin all)
    //
    //Future attendanceControllerListTeam() async
    test('test attendanceControllerListTeam', () async {
      // TODO
    });

  });
}
