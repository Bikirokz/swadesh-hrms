# hrms_api_client.api.AttendanceApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**attendanceControllerCheckIn**](AttendanceApi.md#attendancecontrollercheckin) | **POST** /api/v1/attendance/check-in | Geofenced, server-time check-in
[**attendanceControllerCheckOut**](AttendanceApi.md#attendancecontrollercheckout) | **POST** /api/v1/attendance/check-out | Geofenced, server-time check-out
[**attendanceControllerCorrect**](AttendanceApi.md#attendancecontrollercorrect) | **PATCH** /api/v1/attendance/{id}/correct | HR/Admin direct attendance correction (reason mandatory)
[**attendanceControllerGetSummary**](AttendanceApi.md#attendancecontrollergetsummary) | **GET** /api/v1/attendance/summary | Get own monthly attendance summary
[**attendanceControllerGetToday**](AttendanceApi.md#attendancecontrollergettoday) | **GET** /api/v1/attendance/today | Get own today attendance status and allowed locations
[**attendanceControllerListOwn**](AttendanceApi.md#attendancecontrollerlistown) | **GET** /api/v1/attendance | List own attendance records for a date range
[**attendanceControllerListTeam**](AttendanceApi.md#attendancecontrollerlistteam) | **GET** /api/v1/attendance/team | List team attendance (Manager direct reports only; HR/Admin all)
[**correctionsControllerList**](AttendanceApi.md#correctionscontrollerlist) | **GET** /api/v1/attendance/corrections | List attendance corrections (own, Manager direct reports, or HR/Admin all)
[**correctionsControllerSubmit**](AttendanceApi.md#correctionscontrollersubmit) | **POST** /api/v1/attendance/corrections | Submit attendance correction request (Manager -&gt; HR)


# **attendanceControllerCheckIn**
> AttendanceRecordDto attendanceControllerCheckIn(punchDto)

Geofenced, server-time check-in

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAttendanceApi();
final PunchDto punchDto = ; // PunchDto | 

try {
    final response = api.attendanceControllerCheckIn(punchDto);
    print(response);
} on DioException catch (e) {
    print('Exception when calling AttendanceApi->attendanceControllerCheckIn: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **punchDto** | [**PunchDto**](PunchDto.md)|  | 

### Return type

[**AttendanceRecordDto**](AttendanceRecordDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **attendanceControllerCheckOut**
> AttendanceRecordDto attendanceControllerCheckOut(punchDto)

Geofenced, server-time check-out

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAttendanceApi();
final PunchDto punchDto = ; // PunchDto | 

try {
    final response = api.attendanceControllerCheckOut(punchDto);
    print(response);
} on DioException catch (e) {
    print('Exception when calling AttendanceApi->attendanceControllerCheckOut: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **punchDto** | [**PunchDto**](PunchDto.md)|  | 

### Return type

[**AttendanceRecordDto**](AttendanceRecordDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **attendanceControllerCorrect**
> attendanceControllerCorrect(id, correctAttendanceDto)

HR/Admin direct attendance correction (reason mandatory)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAttendanceApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final CorrectAttendanceDto correctAttendanceDto = ; // CorrectAttendanceDto | 

try {
    api.attendanceControllerCorrect(id, correctAttendanceDto);
} on DioException catch (e) {
    print('Exception when calling AttendanceApi->attendanceControllerCorrect: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **correctAttendanceDto** | [**CorrectAttendanceDto**](CorrectAttendanceDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **attendanceControllerGetSummary**
> AttendanceSummaryDto attendanceControllerGetSummary()

Get own monthly attendance summary

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAttendanceApi();

try {
    final response = api.attendanceControllerGetSummary();
    print(response);
} on DioException catch (e) {
    print('Exception when calling AttendanceApi->attendanceControllerGetSummary: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

[**AttendanceSummaryDto**](AttendanceSummaryDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **attendanceControllerGetToday**
> attendanceControllerGetToday()

Get own today attendance status and allowed locations

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAttendanceApi();

try {
    api.attendanceControllerGetToday();
} on DioException catch (e) {
    print('Exception when calling AttendanceApi->attendanceControllerGetToday: $e\n');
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

# **attendanceControllerListOwn**
> attendanceControllerListOwn()

List own attendance records for a date range

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAttendanceApi();

try {
    api.attendanceControllerListOwn();
} on DioException catch (e) {
    print('Exception when calling AttendanceApi->attendanceControllerListOwn: $e\n');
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

# **attendanceControllerListTeam**
> attendanceControllerListTeam()

List team attendance (Manager direct reports only; HR/Admin all)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAttendanceApi();

try {
    api.attendanceControllerListTeam();
} on DioException catch (e) {
    print('Exception when calling AttendanceApi->attendanceControllerListTeam: $e\n');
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

# **correctionsControllerList**
> correctionsControllerList()

List attendance corrections (own, Manager direct reports, or HR/Admin all)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAttendanceApi();

try {
    api.correctionsControllerList();
} on DioException catch (e) {
    print('Exception when calling AttendanceApi->correctionsControllerList: $e\n');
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

# **correctionsControllerSubmit**
> correctionsControllerSubmit(createCorrectionDto)

Submit attendance correction request (Manager -> HR)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAttendanceApi();
final CreateCorrectionDto createCorrectionDto = ; // CreateCorrectionDto | 

try {
    api.correctionsControllerSubmit(createCorrectionDto);
} on DioException catch (e) {
    print('Exception when calling AttendanceApi->correctionsControllerSubmit: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **createCorrectionDto** | [**CreateCorrectionDto**](CreateCorrectionDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

