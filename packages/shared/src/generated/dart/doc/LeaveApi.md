# hrms_api_client.api.LeaveApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**leaveControllerAdjustBalance**](LeaveApi.md#leavecontrolleradjustbalance) | **POST** /api/v1/leave-balances/adjust | Manually adjust leave balance (HR/Admin only)
[**leaveControllerCalendar**](LeaveApi.md#leavecontrollercalendar) | **GET** /api/v1/leave/calendar | Leave calendar (HR/Admin all; Manager team; no reasons/attachments)
[**leaveControllerCancel**](LeaveApi.md#leavecontrollercancel) | **POST** /api/v1/leave/requests/{id}/cancel | Cancel own pending leave request
[**leaveControllerCreateRequest**](LeaveApi.md#leavecontrollercreaterequest) | **POST** /api/v1/leave/requests | Apply for leave (cross-year split &amp; balance locked)
[**leaveControllerCreateType**](LeaveApi.md#leavecontrollercreatetype) | **POST** /api/v1/leave-types | Create leave type (HR/Admin only)
[**leaveControllerDeleteType**](LeaveApi.md#leavecontrollerdeletetype) | **DELETE** /api/v1/leave-types/{id} | Soft-delete leave type (HR/Admin only)
[**leaveControllerGetBalance**](LeaveApi.md#leavecontrollergetbalance) | **GET** /api/v1/leave/balance | Get leave balances for self (or user_id for HR/Admin)
[**leaveControllerListApprovals**](LeaveApi.md#leavecontrollerlistapprovals) | **GET** /api/v1/leave/approvals | List pending leave approvals for caller
[**leaveControllerListMine**](LeaveApi.md#leavecontrollerlistmine) | **GET** /api/v1/leave/requests | List own leave requests with current approver and age
[**leaveControllerListTypes**](LeaveApi.md#leavecontrollerlisttypes) | **GET** /api/v1/leave/types | List active leave types
[**leaveControllerRevoke**](LeaveApi.md#leavecontrollerrevoke) | **POST** /api/v1/leave/requests/{id}/revoke | Revoke approved future leave (HR/Admin only)
[**leaveControllerUpdateType**](LeaveApi.md#leavecontrollerupdatetype) | **PATCH** /api/v1/leave-types/{id} | Update leave type (HR/Admin only)


# **leaveControllerAdjustBalance**
> leaveControllerAdjustBalance(adjustLeaveBalanceDto)

Manually adjust leave balance (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getLeaveApi();
final AdjustLeaveBalanceDto adjustLeaveBalanceDto = ; // AdjustLeaveBalanceDto | 

try {
    api.leaveControllerAdjustBalance(adjustLeaveBalanceDto);
} on DioException catch (e) {
    print('Exception when calling LeaveApi->leaveControllerAdjustBalance: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **adjustLeaveBalanceDto** | [**AdjustLeaveBalanceDto**](AdjustLeaveBalanceDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **leaveControllerCalendar**
> leaveControllerCalendar()

Leave calendar (HR/Admin all; Manager team; no reasons/attachments)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getLeaveApi();

try {
    api.leaveControllerCalendar();
} on DioException catch (e) {
    print('Exception when calling LeaveApi->leaveControllerCalendar: $e\n');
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

# **leaveControllerCancel**
> leaveControllerCancel(id)

Cancel own pending leave request

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getLeaveApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.leaveControllerCancel(id);
} on DioException catch (e) {
    print('Exception when calling LeaveApi->leaveControllerCancel: $e\n');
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

# **leaveControllerCreateRequest**
> leaveControllerCreateRequest(createLeaveRequestDto)

Apply for leave (cross-year split & balance locked)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getLeaveApi();
final CreateLeaveRequestDto createLeaveRequestDto = ; // CreateLeaveRequestDto | 

try {
    api.leaveControllerCreateRequest(createLeaveRequestDto);
} on DioException catch (e) {
    print('Exception when calling LeaveApi->leaveControllerCreateRequest: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **createLeaveRequestDto** | [**CreateLeaveRequestDto**](CreateLeaveRequestDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **leaveControllerCreateType**
> leaveControllerCreateType(createLeaveTypeDto)

Create leave type (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getLeaveApi();
final CreateLeaveTypeDto createLeaveTypeDto = ; // CreateLeaveTypeDto | 

try {
    api.leaveControllerCreateType(createLeaveTypeDto);
} on DioException catch (e) {
    print('Exception when calling LeaveApi->leaveControllerCreateType: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **createLeaveTypeDto** | [**CreateLeaveTypeDto**](CreateLeaveTypeDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **leaveControllerDeleteType**
> leaveControllerDeleteType(id)

Soft-delete leave type (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getLeaveApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.leaveControllerDeleteType(id);
} on DioException catch (e) {
    print('Exception when calling LeaveApi->leaveControllerDeleteType: $e\n');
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

# **leaveControllerGetBalance**
> leaveControllerGetBalance()

Get leave balances for self (or user_id for HR/Admin)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getLeaveApi();

try {
    api.leaveControllerGetBalance();
} on DioException catch (e) {
    print('Exception when calling LeaveApi->leaveControllerGetBalance: $e\n');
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

# **leaveControllerListApprovals**
> leaveControllerListApprovals()

List pending leave approvals for caller

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getLeaveApi();

try {
    api.leaveControllerListApprovals();
} on DioException catch (e) {
    print('Exception when calling LeaveApi->leaveControllerListApprovals: $e\n');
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

# **leaveControllerListMine**
> leaveControllerListMine()

List own leave requests with current approver and age

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getLeaveApi();

try {
    api.leaveControllerListMine();
} on DioException catch (e) {
    print('Exception when calling LeaveApi->leaveControllerListMine: $e\n');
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

# **leaveControllerListTypes**
> leaveControllerListTypes()

List active leave types

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getLeaveApi();

try {
    api.leaveControllerListTypes();
} on DioException catch (e) {
    print('Exception when calling LeaveApi->leaveControllerListTypes: $e\n');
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

# **leaveControllerRevoke**
> leaveControllerRevoke(id, revokeLeaveDto)

Revoke approved future leave (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getLeaveApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final RevokeLeaveDto revokeLeaveDto = ; // RevokeLeaveDto | 

try {
    api.leaveControllerRevoke(id, revokeLeaveDto);
} on DioException catch (e) {
    print('Exception when calling LeaveApi->leaveControllerRevoke: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **revokeLeaveDto** | [**RevokeLeaveDto**](RevokeLeaveDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **leaveControllerUpdateType**
> leaveControllerUpdateType(id, updateLeaveTypeDto)

Update leave type (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getLeaveApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final UpdateLeaveTypeDto updateLeaveTypeDto = ; // UpdateLeaveTypeDto | 

try {
    api.leaveControllerUpdateType(id, updateLeaveTypeDto);
} on DioException catch (e) {
    print('Exception when calling LeaveApi->leaveControllerUpdateType: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **updateLeaveTypeDto** | [**UpdateLeaveTypeDto**](UpdateLeaveTypeDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

