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
[**reportsControllerDepartmentWise**](ReportsApi.md#reportscontrollerdepartmentwise) | **GET** /api/v1/reports/attendance/department-wise | Department-wise attendance report (HR/Admin only)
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

# **reportsControllerDepartmentWise**
> reportsControllerDepartmentWise()

Department-wise attendance report (HR/Admin only)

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

