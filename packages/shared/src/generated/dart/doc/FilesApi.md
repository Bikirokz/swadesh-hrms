# hrms_api_client.api.FilesApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**filesControllerGetFileUrl**](FilesApi.md#filescontrollergetfileurl) | **GET** /api/v1/files/{id}/url | Get short-lived signed URL for non-document files (always 403 for EMPLOYEE_DOCUMENT)
[**filesControllerUploadFile**](FilesApi.md#filescontrolleruploadfile) | **POST** /api/v1/files | Upload general file (EMPLOYEE_DOCUMENT must use /users/:id/documents)


# **filesControllerGetFileUrl**
> filesControllerGetFileUrl(id)

Get short-lived signed URL for non-document files (always 403 for EMPLOYEE_DOCUMENT)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getFilesApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.filesControllerGetFileUrl(id);
} on DioException catch (e) {
    print('Exception when calling FilesApi->filesControllerGetFileUrl: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **filesControllerUploadFile**
> filesControllerUploadFile()

Upload general file (EMPLOYEE_DOCUMENT must use /users/:id/documents)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getFilesApi();

try {
    api.filesControllerUploadFile();
} on DioException catch (e) {
    print('Exception when calling FilesApi->filesControllerUploadFile: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

