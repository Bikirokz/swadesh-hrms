import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for AuditLogsApi
void main() {
  final instance = HrmsApiClient().getAuditLogsApi();

  group(AuditLogsApi, () {
    // List append-only audit logs (Admin only)
    //
    //Future<AuditLogListResponseDto> auditControllerList() async
    test('test auditControllerList', () async {
      // TODO
    });

  });
}
