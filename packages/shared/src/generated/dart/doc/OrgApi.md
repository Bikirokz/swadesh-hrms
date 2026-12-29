# hrms_api_client.api.OrgApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**orgControllerCreateDepartment**](OrgApi.md#orgcontrollercreatedepartment) | **POST** /api/v1/departments | Create department (Admin only)
[**orgControllerCreateLocation**](OrgApi.md#orgcontrollercreatelocation) | **POST** /api/v1/locations | Create office location (Admin only)
[**orgControllerDeleteDepartment**](OrgApi.md#orgcontrollerdeletedepartment) | **DELETE** /api/v1/departments/{id} | Soft-delete department (Admin only)
[**orgControllerDeleteLocation**](OrgApi.md#orgcontrollerdeletelocation) | **DELETE** /api/v1/locations/{id} | Soft-delete office location (Admin only)
[**orgControllerListDepartments**](OrgApi.md#orgcontrollerlistdepartments) | **GET** /api/v1/departments | List departments
[**orgControllerListLocations**](OrgApi.md#orgcontrollerlistlocations) | **GET** /api/v1/locations | List office locations
[**orgControllerUpdateDepartment**](OrgApi.md#orgcontrollerupdatedepartment) | **PATCH** /api/v1/departments/{id} | Update department (Admin only)
[**orgControllerUpdateLocation**](OrgApi.md#orgcontrollerupdatelocation) | **PATCH** /api/v1/locations/{id} | Update office location (Admin only)


# **orgControllerCreateDepartment**
> DepartmentResponseDto orgControllerCreateDepartment(createDepartmentDto)

Create department (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getOrgApi();
final CreateDepartmentDto createDepartmentDto = ; // CreateDepartmentDto | 

try {
    final response = api.orgControllerCreateDepartment(createDepartmentDto);
    print(response);
} on DioException catch (e) {
    print('Exception when calling OrgApi->orgControllerCreateDepartment: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **createDepartmentDto** | [**CreateDepartmentDto**](CreateDepartmentDto.md)|  | 

### Return type

[**DepartmentResponseDto**](DepartmentResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **orgControllerCreateLocation**
> LocationResponseDto orgControllerCreateLocation(createLocationDto)

Create office location (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getOrgApi();
final CreateLocationDto createLocationDto = ; // CreateLocationDto | 

try {
    final response = api.orgControllerCreateLocation(createLocationDto);
    print(response);
} on DioException catch (e) {
    print('Exception when calling OrgApi->orgControllerCreateLocation: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **createLocationDto** | [**CreateLocationDto**](CreateLocationDto.md)|  | 

### Return type

[**LocationResponseDto**](LocationResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **orgControllerDeleteDepartment**
> orgControllerDeleteDepartment(id)

Soft-delete department (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getOrgApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.orgControllerDeleteDepartment(id);
} on DioException catch (e) {
    print('Exception when calling OrgApi->orgControllerDeleteDepartment: $e\n');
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

# **orgControllerDeleteLocation**
> orgControllerDeleteLocation(id)

Soft-delete office location (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getOrgApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.orgControllerDeleteLocation(id);
} on DioException catch (e) {
    print('Exception when calling OrgApi->orgControllerDeleteLocation: $e\n');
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

# **orgControllerListDepartments**
> DepartmentListResponseDto orgControllerListDepartments()

List departments

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getOrgApi();

try {
    final response = api.orgControllerListDepartments();
    print(response);
} on DioException catch (e) {
    print('Exception when calling OrgApi->orgControllerListDepartments: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

[**DepartmentListResponseDto**](DepartmentListResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **orgControllerListLocations**
> LocationListResponseDto orgControllerListLocations()

List office locations

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getOrgApi();

try {
    final response = api.orgControllerListLocations();
    print(response);
} on DioException catch (e) {
    print('Exception when calling OrgApi->orgControllerListLocations: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

[**LocationListResponseDto**](LocationListResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **orgControllerUpdateDepartment**
> DepartmentResponseDto orgControllerUpdateDepartment(id, updateDepartmentDto)

Update department (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getOrgApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final UpdateDepartmentDto updateDepartmentDto = ; // UpdateDepartmentDto | 

try {
    final response = api.orgControllerUpdateDepartment(id, updateDepartmentDto);
    print(response);
} on DioException catch (e) {
    print('Exception when calling OrgApi->orgControllerUpdateDepartment: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **updateDepartmentDto** | [**UpdateDepartmentDto**](UpdateDepartmentDto.md)|  | 

### Return type

[**DepartmentResponseDto**](DepartmentResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **orgControllerUpdateLocation**
> LocationResponseDto orgControllerUpdateLocation(id, updateLocationDto)

Update office location (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getOrgApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final UpdateLocationDto updateLocationDto = ; // UpdateLocationDto | 

try {
    final response = api.orgControllerUpdateLocation(id, updateLocationDto);
    print(response);
} on DioException catch (e) {
    print('Exception when calling OrgApi->orgControllerUpdateLocation: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **updateLocationDto** | [**UpdateLocationDto**](UpdateLocationDto.md)|  | 

### Return type

[**LocationResponseDto**](LocationResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

