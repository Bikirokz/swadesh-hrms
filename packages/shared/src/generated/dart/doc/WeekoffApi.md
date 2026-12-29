# hrms_api_client.api.WeekoffApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**weekoffControllerCancel**](WeekoffApi.md#weekoffcontrollercancel) | **POST** /api/v1/weekoff/requests/{id}/cancel | Cancel own pending week-off swap request
[**weekoffControllerCreate**](WeekoffApi.md#weekoffcontrollercreate) | **POST** /api/v1/weekoff/requests | Submit a week-off swap request (single-step HR approval)
[**weekoffControllerGetContext**](WeekoffApi.md#weekoffcontrollergetcontext) | **GET** /api/v1/weekoff/context | Get week-off swap context (baseline off day, notice, day eligibility) for a Mon–Sun week
[**weekoffControllerList**](WeekoffApi.md#weekoffcontrollerlist) | **GET** /api/v1/weekoff/requests | List own week-off swap requests (HR/Admin may pass scope&#x3D;all)
[**weekoffControllerListApprovals**](WeekoffApi.md#weekoffcontrollerlistapprovals) | **GET** /api/v1/weekoff/approvals | List pending week-off approvals for caller (HR/Admin)
[**weekoffControllerRevoke**](WeekoffApi.md#weekoffcontrollerrevoke) | **POST** /api/v1/weekoff/requests/{id}/revoke | Revoke approved week-off swap (HR/Admin only)


# **weekoffControllerCancel**
> weekoffControllerCancel(id)

Cancel own pending week-off swap request

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getWeekoffApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.weekoffControllerCancel(id);
} on DioException catch (e) {
    print('Exception when calling WeekoffApi->weekoffControllerCancel: $e\n');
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

# **weekoffControllerCreate**
> weekoffControllerCreate(createWeekoffRequestDto)

Submit a week-off swap request (single-step HR approval)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getWeekoffApi();
final CreateWeekoffRequestDto createWeekoffRequestDto = ; // CreateWeekoffRequestDto | 

try {
    api.weekoffControllerCreate(createWeekoffRequestDto);
} on DioException catch (e) {
    print('Exception when calling WeekoffApi->weekoffControllerCreate: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **createWeekoffRequestDto** | [**CreateWeekoffRequestDto**](CreateWeekoffRequestDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **weekoffControllerGetContext**
> weekoffControllerGetContext()

Get week-off swap context (baseline off day, notice, day eligibility) for a Mon–Sun week

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getWeekoffApi();

try {
    api.weekoffControllerGetContext();
} on DioException catch (e) {
    print('Exception when calling WeekoffApi->weekoffControllerGetContext: $e\n');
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

# **weekoffControllerList**
> weekoffControllerList()

List own week-off swap requests (HR/Admin may pass scope=all)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getWeekoffApi();

try {
    api.weekoffControllerList();
} on DioException catch (e) {
    print('Exception when calling WeekoffApi->weekoffControllerList: $e\n');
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

# **weekoffControllerListApprovals**
> weekoffControllerListApprovals()

List pending week-off approvals for caller (HR/Admin)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getWeekoffApi();

try {
    api.weekoffControllerListApprovals();
} on DioException catch (e) {
    print('Exception when calling WeekoffApi->weekoffControllerListApprovals: $e\n');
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

# **weekoffControllerRevoke**
> weekoffControllerRevoke(id, revokeWeekoffDto)

Revoke approved week-off swap (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getWeekoffApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final RevokeWeekoffDto revokeWeekoffDto = ; // RevokeWeekoffDto | 

try {
    api.weekoffControllerRevoke(id, revokeWeekoffDto);
} on DioException catch (e) {
    print('Exception when calling WeekoffApi->weekoffControllerRevoke: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **revokeWeekoffDto** | [**RevokeWeekoffDto**](RevokeWeekoffDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

