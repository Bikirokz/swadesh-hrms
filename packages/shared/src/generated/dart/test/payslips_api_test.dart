import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for PayslipsApi
void main() {
  final instance = HrmsApiClient().getPayslipsApi();

  group(PayslipsApi, () {
    // Get short-lived signed URL for own payslip PDF (or HR)
    //
    //Future payslipControllerDownload(String id, { String disposition }) async
    test('test payslipControllerDownload', () async {
      // TODO
    });

    // List own published payslips
    //
    //Future payslipControllerListOwn({ num year }) async
    test('test payslipControllerListOwn', () async {
      // TODO
    });

    // Generate and publish payslip PDFs for locked payroll run (HR only)
    //
    //Future payslipControllerPublishPayslips(String id) async
    test('test payslipControllerPublishPayslips', () async {
      // TODO
    });

  });
}
