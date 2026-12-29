# hrms_api_client.api.HolidaysApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**holidaysControllerCreate**](HolidaysApi.md#holidayscontrollercreate) | **POST** /api/v1/holidays | Create holiday (HR/Admin only)
[**holidaysControllerList**](HolidaysApi.md#holidayscontrollerlist) | **GET** /api/v1/holidays | List holidays (optional year and location filter)
[**holidaysControllerRemove**](HolidaysApi.md#holidayscontrollerremove) | **DELETE** /api/v1/holidays/{id} | Soft-delete holiday (HR/Admin only)
[**holidaysControllerUpdate**](HolidaysApi.md#holidayscontrollerupdate) | **PATCH** /api/v1/holidays/{id} | Update holiday (HR/Admin only)


# **holidaysControllerCreate**
> holidaysControllerCreate(createHolidayDto)

Create holiday (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getHolidaysApi();
final CreateHolidayDto createHolidayDto = ; // CreateHolidayDto | 

try {
    api.holidaysControllerCreate(createHolidayDto);
} on DioException catch (e) {
    print('Exception when calling HolidaysApi->holidaysControllerCreate: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **createHolidayDto** | [**CreateHolidayDto**](CreateHolidayDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **holidaysControllerList**
> holidaysControllerList()

List holidays (optional year and location filter)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getHolidaysApi();

try {
    api.holidaysControllerList();
} on DioException catch (e) {
    print('Exception when calling HolidaysApi->holidaysControllerList: $e\n');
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

# **holidaysControllerRemove**
> holidaysControllerRemove(id)

Soft-delete holiday (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getHolidaysApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.holidaysControllerRemove(id);
} on DioException catch (e) {
    print('Exception when calling HolidaysApi->holidaysControllerRemove: $e\n');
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

# **holidaysControllerUpdate**
> holidaysControllerUpdate(id, updateHolidayDto)

Update holiday (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getHolidaysApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final UpdateHolidayDto updateHolidayDto = ; // UpdateHolidayDto | 

try {
    api.holidaysControllerUpdate(id, updateHolidayDto);
} on DioException catch (e) {
    print('Exception when calling HolidaysApi->holidaysControllerUpdate: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **updateHolidayDto** | [**UpdateHolidayDto**](UpdateHolidayDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

