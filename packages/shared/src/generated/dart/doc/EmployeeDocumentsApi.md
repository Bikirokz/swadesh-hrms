# hrms_api_client.api.EmployeeDocumentsApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**documentsControllerDownload**](EmployeeDocumentsApi.md#documentscontrollerdownload) | **GET** /api/v1/users/{id}/documents/{docId}/download | Get short-lived signed download URL (HR/Admin only)
[**documentsControllerList**](EmployeeDocumentsApi.md#documentscontrollerlist) | **GET** /api/v1/users/{id}/documents | List employee documents (HR/Admin only)
[**documentsControllerRemove**](EmployeeDocumentsApi.md#documentscontrollerremove) | **DELETE** /api/v1/users/{id}/documents/{docId} | Soft-delete employee document (HR/Admin only)
[**documentsControllerUpdateMetadata**](EmployeeDocumentsApi.md#documentscontrollerupdatemetadata) | **PATCH** /api/v1/users/{id}/documents/{docId} | Update employee document metadata (HR/Admin only)
[**documentsControllerUpload**](EmployeeDocumentsApi.md#documentscontrollerupload) | **POST** /api/v1/users/{id}/documents | Upload employee document (HR/Admin only)


# **documentsControllerDownload**
> documentsControllerDownload(docId, id)

Get short-lived signed download URL (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getEmployeeDocumentsApi();
final String docId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.documentsControllerDownload(docId, id);
} on DioException catch (e) {
    print('Exception when calling EmployeeDocumentsApi->documentsControllerDownload: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **docId** | **String**|  | 
 **id** | **String**|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **documentsControllerList**
> documentsControllerList(id)

List employee documents (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getEmployeeDocumentsApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.documentsControllerList(id);
} on DioException catch (e) {
    print('Exception when calling EmployeeDocumentsApi->documentsControllerList: $e\n');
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

# **documentsControllerRemove**
> documentsControllerRemove(docId, id)

Soft-delete employee document (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getEmployeeDocumentsApi();
final String docId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.documentsControllerRemove(docId, id);
} on DioException catch (e) {
    print('Exception when calling EmployeeDocumentsApi->documentsControllerRemove: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **docId** | **String**|  | 
 **id** | **String**|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **documentsControllerUpdateMetadata**
> documentsControllerUpdateMetadata(docId, id, updateDocumentMetadataDto)

Update employee document metadata (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getEmployeeDocumentsApi();
final String docId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final UpdateDocumentMetadataDto updateDocumentMetadataDto = ; // UpdateDocumentMetadataDto | 

try {
    api.documentsControllerUpdateMetadata(docId, id, updateDocumentMetadataDto);
} on DioException catch (e) {
    print('Exception when calling EmployeeDocumentsApi->documentsControllerUpdateMetadata: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **docId** | **String**|  | 
 **id** | **String**|  | 
 **updateDocumentMetadataDto** | [**UpdateDocumentMetadataDto**](UpdateDocumentMetadataDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **documentsControllerUpload**
> documentsControllerUpload(id)

Upload employee document (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getEmployeeDocumentsApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.documentsControllerUpload(id);
} on DioException catch (e) {
    print('Exception when calling EmployeeDocumentsApi->documentsControllerUpload: $e\n');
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

