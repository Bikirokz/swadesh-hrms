import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for SettingsApi
void main() {
  final instance = HrmsApiClient().getSettingsApi();

  group(SettingsApi, () {
    // List all system settings (Admin only)
    //
    //Future<SettingsListResponseDto> settingsControllerList() async
    test('test settingsControllerList', () async {
      // TODO
    });

    // Update one or more system settings (Admin only)
    //
    //Future<SettingsListResponseDto> settingsControllerUpdate(UpdateSettingsDto updateSettingsDto) async
    test('test settingsControllerUpdate', () async {
      // TODO
    });

  });
}
