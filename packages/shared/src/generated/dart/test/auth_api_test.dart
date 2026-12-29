import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for AuthApi
void main() {
  final instance = HrmsApiClient().getAuthApi();

  group(AuthApi, () {
    // Authenticate with employee code and password
    //
    //Future<LoginResponseDto> authControllerLogin() async
    test('test authControllerLogin', () async {
      // TODO
    });

  });
}
