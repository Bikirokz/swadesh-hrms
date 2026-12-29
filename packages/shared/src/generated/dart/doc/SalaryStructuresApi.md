# hrms_api_client.api.SalaryStructuresApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**salaryStructuresControllerCreate**](SalaryStructuresApi.md#salarystructurescontrollercreate) | **POST** /api/v1/salary-structures | Create new effective-dated salary structure version (HR only)
[**salaryStructuresControllerGetOne**](SalaryStructuresApi.md#salarystructurescontrollergetone) | **GET** /api/v1/salary-structures/{id} | Get salary structure by ID (HR only)
[**salaryStructuresControllerList**](SalaryStructuresApi.md#salarystructurescontrollerlist) | **GET** /api/v1/salary-structures | List versioned salary structures (HR only)


# **salaryStructuresControllerCreate**
> salaryStructuresControllerCreate(createSalaryStructureDto)

Create new effective-dated salary structure version (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getSalaryStructuresApi();
final CreateSalaryStructureDto createSalaryStructureDto = ; // CreateSalaryStructureDto | 

try {
    api.salaryStructuresControllerCreate(createSalaryStructureDto);
} on DioException catch (e) {
    print('Exception when calling SalaryStructuresApi->salaryStructuresControllerCreate: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **createSalaryStructureDto** | [**CreateSalaryStructureDto**](CreateSalaryStructureDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **salaryStructuresControllerGetOne**
> salaryStructuresControllerGetOne(id)

Get salary structure by ID (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getSalaryStructuresApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.salaryStructuresControllerGetOne(id);
} on DioException catch (e) {
    print('Exception when calling SalaryStructuresApi->salaryStructuresControllerGetOne: $e\n');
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

# **salaryStructuresControllerList**
> salaryStructuresControllerList()

List versioned salary structures (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getSalaryStructuresApi();

try {
    api.salaryStructuresControllerList();
} on DioException catch (e) {
    print('Exception when calling SalaryStructuresApi->salaryStructuresControllerList: $e\n');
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

