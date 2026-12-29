import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for ReportsApi
void main() {
  final instance = HrmsApiClient().getReportsApi();

  group(ReportsApi, () {
    // Department-wise attendance report (HR/Admin only)
    //
    //Future reportsControllerDepartmentWise() async
    test('test reportsControllerDepartmentWise', () async {
      // TODO
    });

    // Monthly attendance summary (HR/Admin all; Manager direct reports only)
    //
    //Future reportsControllerMonthlySummary() async
    test('test reportsControllerMonthlySummary', () async {
      // TODO
    });

  });
}
