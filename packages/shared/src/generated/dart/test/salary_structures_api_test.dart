import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for SalaryStructuresApi
void main() {
  final instance = HrmsApiClient().getSalaryStructuresApi();

  group(SalaryStructuresApi, () {
    // Create new effective-dated salary structure version (HR only)
    //
    //Future salaryStructuresControllerCreate(CreateSalaryStructureDto createSalaryStructureDto) async
    test('test salaryStructuresControllerCreate', () async {
      // TODO
    });

    // Get salary structure by ID (HR only)
    //
    //Future salaryStructuresControllerGetOne(String id) async
    test('test salaryStructuresControllerGetOne', () async {
      // TODO
    });

    // List versioned salary structures (HR only)
    //
    //Future salaryStructuresControllerList() async
    test('test salaryStructuresControllerList', () async {
      // TODO
    });

  });
}
