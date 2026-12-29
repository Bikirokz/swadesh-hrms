import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for FilesApi
void main() {
  final instance = HrmsApiClient().getFilesApi();

  group(FilesApi, () {
    // Get short-lived signed URL for non-document files (always 403 for EMPLOYEE_DOCUMENT)
    //
    //Future filesControllerGetFileUrl(String id) async
    test('test filesControllerGetFileUrl', () async {
      // TODO
    });

    // Upload general file (EMPLOYEE_DOCUMENT must use /users/:id/documents)
    //
    //Future filesControllerUploadFile() async
    test('test filesControllerUploadFile', () async {
      // TODO
    });

  });
}
