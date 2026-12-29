import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for HolidaysApi
void main() {
  final instance = HrmsApiClient().getHolidaysApi();

  group(HolidaysApi, () {
    // Create holiday (HR/Admin only)
    //
    //Future holidaysControllerCreate(CreateHolidayDto createHolidayDto) async
    test('test holidaysControllerCreate', () async {
      // TODO
    });

    // List holidays (optional year and location filter)
    //
    //Future holidaysControllerList() async
    test('test holidaysControllerList', () async {
      // TODO
    });

    // Soft-delete holiday (HR/Admin only)
    //
    //Future holidaysControllerRemove(String id) async
    test('test holidaysControllerRemove', () async {
      // TODO
    });

    // Update holiday (HR/Admin only)
    //
    //Future holidaysControllerUpdate(String id, UpdateHolidayDto updateHolidayDto) async
    test('test holidaysControllerUpdate', () async {
      // TODO
    });

  });
}
