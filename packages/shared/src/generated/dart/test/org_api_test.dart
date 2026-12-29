import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for OrgApi
void main() {
  final instance = HrmsApiClient().getOrgApi();

  group(OrgApi, () {
    // Create department (Admin only)
    //
    //Future<DepartmentResponseDto> orgControllerCreateDepartment(CreateDepartmentDto createDepartmentDto) async
    test('test orgControllerCreateDepartment', () async {
      // TODO
    });

    // Create office location (Admin only)
    //
    //Future<LocationResponseDto> orgControllerCreateLocation(CreateLocationDto createLocationDto) async
    test('test orgControllerCreateLocation', () async {
      // TODO
    });

    // Soft-delete department (Admin only)
    //
    //Future orgControllerDeleteDepartment(String id) async
    test('test orgControllerDeleteDepartment', () async {
      // TODO
    });

    // Soft-delete office location (Admin only)
    //
    //Future orgControllerDeleteLocation(String id) async
    test('test orgControllerDeleteLocation', () async {
      // TODO
    });

    // List departments
    //
    //Future<DepartmentListResponseDto> orgControllerListDepartments() async
    test('test orgControllerListDepartments', () async {
      // TODO
    });

    // List office locations
    //
    //Future<LocationListResponseDto> orgControllerListLocations() async
    test('test orgControllerListLocations', () async {
      // TODO
    });

    // Update department (Admin only)
    //
    //Future<DepartmentResponseDto> orgControllerUpdateDepartment(String id, UpdateDepartmentDto updateDepartmentDto) async
    test('test orgControllerUpdateDepartment', () async {
      // TODO
    });

    // Update office location (Admin only)
    //
    //Future<LocationResponseDto> orgControllerUpdateLocation(String id, UpdateLocationDto updateLocationDto) async
    test('test orgControllerUpdateLocation', () async {
      // TODO
    });

  });
}
