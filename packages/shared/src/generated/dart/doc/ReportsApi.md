# hrms_api_client.api.ReportsApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**phase3ReportsControllerCorrectionsSummary**](ReportsApi.md#phase3reportscontrollercorrectionssummary) | **GET** /api/v1/reports/attendance/corrections-summary | Monthly attendance regularisation summary (JSON/CSV/XLSX)
[**phase3ReportsControllerLeaveUtilisation**](ReportsApi.md#phase3reportscontrollerleaveutilisation) | **GET** /api/v1/reports/leave/utilisation | Leave utilisation report per employee/type/year (JSON/CSV/XLSX)
[**phase5ReportsControllerApprovedVsPaid**](ReportsApi.md#phase5reportscontrollerapprovedvspaid) | **GET** /api/v1/reports/reimbursements/approved-vs-paid | Approved vs paid reimbursement summary (HR/Admin, exact payment route)
[**phase5ReportsControllerByCategory**](ReportsApi.md#phase5reportscontrollerbycategory) | **GET** /api/v1/reports/reimbursements/by-category | Category-wise reimbursement report (HR/Admin, integer paise)
[**phase6ReportsControllerGetPayrollSummary**](ReportsApi.md#phase6reportscontrollergetpayrollsummary) | **GET** /api/v1/reports/payroll/summary | Payroll summary report (reads stored payroll_items; Admin receives aggregates only, zero per-employee data)
[**phase7ReportsControllerAttendanceDetail**](ReportsApi.md#phase7reportscontrollerattendancedetail) | **GET** /api/v1/reports/attendance | Attendance detail report (HR/Admin all; Manager direct reports only)
[**phase7ReportsControllerHrDashboard**](ReportsApi.md#phase7reportscontrollerhrdashboard) | **GET** /api/v1/reports/hr-dashboard | 12-tile HR Dashboard (HR &amp; Admin only; Tile 11 aggregates-only for Admin)
[**phase7ReportsControllerLeaveDetail**](ReportsApi.md#phase7reportscontrollerleavedetail) | **GET** /api/v1/reports/leave | Leave detail report (HR/Admin all; Manager direct reports only; never exposes reasons or attachments)
[**phase7ReportsControllerNonWorkingDayPunches**](ReportsApi.md#phase7reportscontrollernonworkingdaypunches) | **GET** /api/v1/reports/non-working-day-punches | Non-working-day punches report (HR/Admin all; Manager direct reports only)
[**phase7ReportsControllerReimbursementsDetail**](ReportsApi.md#phase7reportscontrollerreimbursementsdetail) | **GET** /api/v1/reports/reimbursements | Reimbursement detail report (HR &amp; Admin only; never exposes bill URLs or storage keys)
[**reportsControllerDepartmentWise**](ReportsApi.md#reportscontrollerdepartmentwise) | **GET** /api/v1/reports/attendance/department-wise | Department-wise attendance report (HR/Admin all; Manager direct reports only)
[**reportsControllerMonthlySummary**](ReportsApi.md#reportscontrollermonthlysummary) | **GET** /api/v1/reports/attendance/monthly-summary | Monthly attendance summary (HR/Admin all; Manager direct reports only)


# **phase3ReportsControllerCorrectionsSummary**
> phase3ReportsControllerCorrectionsSummary()

Monthly attendance regularisation summary (JSON/CSV/XLSX)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReportsApi();

try {
    api.phase3ReportsControllerCorrectionsSummary();
} on DioException catch (e) {
    print('Exception when calling ReportsApi->phase3ReportsControllerCorrectionsSummary: $e\n');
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

# **phase3ReportsControllerLeaveUtilisation**
> phase3ReportsControllerLeaveUtilisation()

Leave utilisation report per employee/type/year (JSON/CSV/XLSX)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReportsApi();

try {
    api.phase3ReportsControllerLeaveUtilisation();
} on DioException catch (e) {
    print('Exception when calling ReportsApi->phase3ReportsControllerLeaveUtilisation: $e\n');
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

# **phase5ReportsControllerApprovedVsPaid**
> phase5ReportsControllerApprovedVsPaid()

Approved vs paid reimbursement summary (HR/Admin, exact payment route)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReportsApi();

try {
    api.phase5ReportsControllerApprovedVsPaid();
} on DioException catch (e) {
    print('Exception when calling ReportsApi->phase5ReportsControllerApprovedVsPaid: $e\n');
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

# **phase5ReportsControllerByCategory**
> phase5ReportsControllerByCategory()

Category-wise reimbursement report (HR/Admin, integer paise)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReportsApi();

try {
    api.phase5ReportsControllerByCategory();
} on DioException catch (e) {
    print('Exception when calling ReportsApi->phase5ReportsControllerByCategory: $e\n');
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

# **phase6ReportsControllerGetPayrollSummary**
> phase6ReportsControllerGetPayrollSummary()

Payroll summary report (reads stored payroll_items; Admin receives aggregates only, zero per-employee data)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReportsApi();

try {
    api.phase6ReportsControllerGetPayrollSummary();
} on DioException catch (e) {
    print('Exception when calling ReportsApi->phase6ReportsControllerGetPayrollSummary: $e\n');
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

# **phase7ReportsControllerAttendanceDetail**
> AttendanceDetailReportResponseDto phase7ReportsControllerAttendanceDetail(to, from, format, attendanceStatus, userId, departmentId)

Attendance detail report (HR/Admin all; Manager direct reports only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReportsApi();
final String to = 2026-12-31; // String | Inclusive end date (YYYY-MM-DD)
final String from = 2026-12-01; // String | Inclusive start date (YYYY-MM-DD)
final String format = format_example; // String | Export format (default: json)
final String attendanceStatus = attendanceStatus_example; // String | Filter by attendance status
final String userId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | Filter by employee user ID (Managers remain scoped to direct reports)
final String departmentId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | Filter by department ID

try {
    final response = api.phase7ReportsControllerAttendanceDetail(to, from, format, attendanceStatus, userId, departmentId);
    print(response);
} on DioException catch (e) {
    print('Exception when calling ReportsApi->phase7ReportsControllerAttendanceDetail: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **to** | **String**| Inclusive end date (YYYY-MM-DD) | 
 **from** | **String**| Inclusive start date (YYYY-MM-DD) | 
 **format** | **String**| Export format (default: json) | [optional] 
 **attendanceStatus** | **String**| Filter by attendance status | [optional] 
 **userId** | **String**| Filter by employee user ID (Managers remain scoped to direct reports) | [optional] 
 **departmentId** | **String**| Filter by department ID | [optional] 

### Return type

[**AttendanceDetailReportResponseDto**](AttendanceDetailReportResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json, text/csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **phase7ReportsControllerHrDashboard**
> HrDashboardResponseDto phase7ReportsControllerHrDashboard(departmentId, to, from)

12-tile HR Dashboard (HR & Admin only; Tile 11 aggregates-only for Admin)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReportsApi();
final String departmentId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | Optional department ID filter
final String to = 2026-12-29; // String | Inclusive end date (YYYY-MM-DD)
final String from = 2026-12-01; // String | Inclusive start date (YYYY-MM-DD)

try {
    final response = api.phase7ReportsControllerHrDashboard(departmentId, to, from);
    print(response);
} on DioException catch (e) {
    print('Exception when calling ReportsApi->phase7ReportsControllerHrDashboard: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **departmentId** | **String**| Optional department ID filter | [optional] 
 **to** | **String**| Inclusive end date (YYYY-MM-DD) | [optional] 
 **from** | **String**| Inclusive start date (YYYY-MM-DD) | [optional] 

### Return type

[**HrDashboardResponseDto**](HrDashboardResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **phase7ReportsControllerLeaveDetail**
> LeaveDetailReportResponseDto phase7ReportsControllerLeaveDetail(to, from, format, leaveTypeId, status, userId, departmentId)

Leave detail report (HR/Admin all; Manager direct reports only; never exposes reasons or attachments)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReportsApi();
final String to = 2026-12-31; // String | Inclusive end date (YYYY-MM-DD)
final String from = 2026-12-01; // String | Inclusive start date (YYYY-MM-DD)
final String format = format_example; // String | Export format (default: json)
final String leaveTypeId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | Filter by leave type ID
final String status = status_example; // String | Filter by leave status
final String userId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | Filter by employee user ID (Managers remain scoped to direct reports)
final String departmentId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | Filter by department ID

try {
    final response = api.phase7ReportsControllerLeaveDetail(to, from, format, leaveTypeId, status, userId, departmentId);
    print(response);
} on DioException catch (e) {
    print('Exception when calling ReportsApi->phase7ReportsControllerLeaveDetail: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **to** | **String**| Inclusive end date (YYYY-MM-DD) | 
 **from** | **String**| Inclusive start date (YYYY-MM-DD) | 
 **format** | **String**| Export format (default: json) | [optional] 
 **leaveTypeId** | **String**| Filter by leave type ID | [optional] 
 **status** | **String**| Filter by leave status | [optional] 
 **userId** | **String**| Filter by employee user ID (Managers remain scoped to direct reports) | [optional] 
 **departmentId** | **String**| Filter by department ID | [optional] 

### Return type

[**LeaveDetailReportResponseDto**](LeaveDetailReportResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json, text/csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **phase7ReportsControllerNonWorkingDayPunches**
> NonWorkingDayPunchesReportResponseDto phase7ReportsControllerNonWorkingDayPunches(to, from, format, userId, departmentId)

Non-working-day punches report (HR/Admin all; Manager direct reports only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReportsApi();
final String to = 2026-12-31; // String | Inclusive end date (YYYY-MM-DD)
final String from = 2026-12-01; // String | Inclusive start date (YYYY-MM-DD)
final String format = format_example; // String | Export format (default: json)
final String userId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | Filter by employee user ID (Managers remain scoped to direct reports)
final String departmentId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | Filter by department ID

try {
    final response = api.phase7ReportsControllerNonWorkingDayPunches(to, from, format, userId, departmentId);
    print(response);
} on DioException catch (e) {
    print('Exception when calling ReportsApi->phase7ReportsControllerNonWorkingDayPunches: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **to** | **String**| Inclusive end date (YYYY-MM-DD) | 
 **from** | **String**| Inclusive start date (YYYY-MM-DD) | 
 **format** | **String**| Export format (default: json) | [optional] 
 **userId** | **String**| Filter by employee user ID (Managers remain scoped to direct reports) | [optional] 
 **departmentId** | **String**| Filter by department ID | [optional] 

### Return type

[**NonWorkingDayPunchesReportResponseDto**](NonWorkingDayPunchesReportResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json, text/csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **phase7ReportsControllerReimbursementsDetail**
> ReimbursementDetailReportResponseDto phase7ReportsControllerReimbursementsDetail(to, from, format, status, userId, departmentId)

Reimbursement detail report (HR & Admin only; never exposes bill URLs or storage keys)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReportsApi();
final String to = 2026-12-31; // String | Inclusive end date (YYYY-MM-DD)
final String from = 2026-12-01; // String | Inclusive start date (YYYY-MM-DD)
final String format = format_example; // String | Export format (default: json)
final String status = status_example; // String | Filter by reimbursement claim status
final String userId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | Filter by employee user ID
final String departmentId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | Filter by department ID

try {
    final response = api.phase7ReportsControllerReimbursementsDetail(to, from, format, status, userId, departmentId);
    print(response);
} on DioException catch (e) {
    print('Exception when calling ReportsApi->phase7ReportsControllerReimbursementsDetail: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **to** | **String**| Inclusive end date (YYYY-MM-DD) | 
 **from** | **String**| Inclusive start date (YYYY-MM-DD) | 
 **format** | **String**| Export format (default: json) | [optional] 
 **status** | **String**| Filter by reimbursement claim status | [optional] 
 **userId** | **String**| Filter by employee user ID | [optional] 
 **departmentId** | **String**| Filter by department ID | [optional] 

### Return type

[**ReimbursementDetailReportResponseDto**](ReimbursementDetailReportResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json, text/csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **reportsControllerDepartmentWise**
> reportsControllerDepartmentWise()

Department-wise attendance report (HR/Admin all; Manager direct reports only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReportsApi();

try {
    api.reportsControllerDepartmentWise();
} on DioException catch (e) {
    print('Exception when calling ReportsApi->reportsControllerDepartmentWise: $e\n');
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

# **reportsControllerMonthlySummary**
> reportsControllerMonthlySummary()

Monthly attendance summary (HR/Admin all; Manager direct reports only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReportsApi();

try {
    api.reportsControllerMonthlySummary();
} on DioException catch (e) {
    print('Exception when calling ReportsApi->reportsControllerMonthlySummary: $e\n');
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

