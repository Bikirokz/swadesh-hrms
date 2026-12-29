import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for MeApi
void main() {
  final instance = HrmsApiClient().getMeApi();

  group(MeApi, () {
    // Get authenticated employee profile (masked bank)
    //
    //Future meControllerGetMe() async
    test('test meControllerGetMe', () async {
      // TODO
    });

    // Register/update FCM push device token
    //
    //Future meControllerUpdateDeviceToken(UpdateDeviceTokenDto updateDeviceTokenDto) async
    test('test meControllerUpdateDeviceToken', () async {
      // TODO
    });

    // Update own emergency contact fields only
    //
    //Future meControllerUpdateProfile(UpdateEmergencyContactDto updateEmergencyContactDto) async
    test('test meControllerUpdateProfile', () async {
      // TODO
    });

  });
}
