import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for HealthApi
void main() {
  final instance = HrmsApiClient().getHealthApi();

  group(HealthApi, () {
    // Check API, PostgreSQL, Redis and MinIO/S3 health
    //
    //Future<HealthResponseDto> healthControllerGetHealth() async
    test('test healthControllerGetHealth', () async {
      // TODO
    });

  });
}
