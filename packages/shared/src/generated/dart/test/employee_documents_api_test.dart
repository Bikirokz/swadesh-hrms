import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for EmployeeDocumentsApi
void main() {
  final instance = HrmsApiClient().getEmployeeDocumentsApi();

  group(EmployeeDocumentsApi, () {
    // Get short-lived signed download URL (HR/Admin only)
    //
    //Future documentsControllerDownload(String docId, String id) async
    test('test documentsControllerDownload', () async {
      // TODO
    });

    // List employee documents (HR/Admin only)
    //
    //Future documentsControllerList(String id) async
    test('test documentsControllerList', () async {
      // TODO
    });

    // Soft-delete employee document (HR/Admin only)
    //
    //Future documentsControllerRemove(String docId, String id) async
    test('test documentsControllerRemove', () async {
      // TODO
    });

    // Update employee document metadata (HR/Admin only)
    //
    //Future documentsControllerUpdateMetadata(String docId, String id, UpdateDocumentMetadataDto updateDocumentMetadataDto) async
    test('test documentsControllerUpdateMetadata', () async {
      // TODO
    });

    // Upload employee document (HR/Admin only)
    //
    //Future documentsControllerUpload(String id) async
    test('test documentsControllerUpload', () async {
      // TODO
    });

  });
}
