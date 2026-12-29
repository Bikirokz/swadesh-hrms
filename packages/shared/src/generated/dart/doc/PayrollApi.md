# hrms_api_client.api.PayrollApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**payrollControllerCreateAdjustment**](PayrollApi.md#payrollcontrollercreateadjustment) | **POST** /api/v1/payroll/adjustments | Create EARNING, DEDUCTION, or PAID_DAYS adjustment (HR only, OQ-12 Option A)
[**payrollControllerCreateRun**](PayrollApi.md#payrollcontrollercreaterun) | **POST** /api/v1/payroll/runs | Create DRAFT payroll run for month/year (HR only)
[**payrollControllerDeleteAdjustment**](PayrollApi.md#payrollcontrollerdeleteadjustment) | **DELETE** /api/v1/payroll/adjustments/{id} | Dismiss/soft-delete unapplied adjustment with reason (HR only)
[**payrollControllerDownloadPayoutExport**](PayrollApi.md#payrollcontrollerdownloadpayoutexport) | **GET** /api/v1/payroll/runs/{id}/payout-exports/{exportId}/download | Get signed download URL for payout export (HR only)
[**payrollControllerGeneratePayoutSheet**](PayrollApi.md#payrollcontrollergeneratepayoutsheet) | **POST** /api/v1/payroll/runs/{id}/payout-sheet | Generate validated bank payout CSV export (HR only)
[**payrollControllerGetRun**](PayrollApi.md#payrollcontrollergetrun) | **GET** /api/v1/payroll/runs/{id} | Get payroll run and items (HR only)
[**payrollControllerGetRunChecks**](PayrollApi.md#payrollcontrollergetrunchecks) | **GET** /api/v1/payroll/runs/{id}/checks | Run pre-lock validation checks (HR only)
[**payrollControllerListAdjustments**](PayrollApi.md#payrollcontrollerlistadjustments) | **GET** /api/v1/payroll/adjustments | List payroll adjustments and unresolved markers (HR only)
[**payrollControllerListPayoutExports**](PayrollApi.md#payrollcontrollerlistpayoutexports) | **GET** /api/v1/payroll/runs/{id}/payout-exports | List payout exports for run (HR only)
[**payrollControllerListRuns**](PayrollApi.md#payrollcontrollerlistruns) | **GET** /api/v1/payroll/runs | List payroll runs (HR only)
[**payrollControllerLockRun**](PayrollApi.md#payrollcontrollerlockrun) | **POST** /api/v1/payroll/runs/{id}/lock | Atomically lock payroll run with snapshots and adjustments (HR only)
[**payrollControllerMarkPaid**](PayrollApi.md#payrollcontrollermarkpaid) | **POST** /api/v1/payroll/runs/{id}/mark-paid | Mark eligible positive-net payroll items PAID and cascade reimbursements (HR only)
[**payrollControllerRecalculateRun**](PayrollApi.md#payrollcontrollerrecalculaterun) | **POST** /api/v1/payroll/runs/{id}/recalculate | Recalculate DRAFT payroll run (HR only)
[**payrollControllerUpdateAdjustment**](PayrollApi.md#payrollcontrollerupdateadjustment) | **PATCH** /api/v1/payroll/adjustments/{id} | Update unapplied adjustment or resolve 0-delta marker (HR only)
[**payrollControllerUpdateItem**](PayrollApi.md#payrollcontrollerupdateitem) | **PATCH** /api/v1/payroll/items/{id} | Update DRAFT payroll item deductions (HR only)


# **payrollControllerCreateAdjustment**
> payrollControllerCreateAdjustment(createPayrollAdjustmentDto)

Create EARNING, DEDUCTION, or PAID_DAYS adjustment (HR only, OQ-12 Option A)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();
final CreatePayrollAdjustmentDto createPayrollAdjustmentDto = ; // CreatePayrollAdjustmentDto | 

try {
    api.payrollControllerCreateAdjustment(createPayrollAdjustmentDto);
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerCreateAdjustment: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **createPayrollAdjustmentDto** | [**CreatePayrollAdjustmentDto**](CreatePayrollAdjustmentDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **payrollControllerCreateRun**
> payrollControllerCreateRun(createPayrollRunDto)

Create DRAFT payroll run for month/year (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();
final CreatePayrollRunDto createPayrollRunDto = ; // CreatePayrollRunDto | 

try {
    api.payrollControllerCreateRun(createPayrollRunDto);
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerCreateRun: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **createPayrollRunDto** | [**CreatePayrollRunDto**](CreatePayrollRunDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **payrollControllerDeleteAdjustment**
> payrollControllerDeleteAdjustment(id, deletePayrollAdjustmentDto)

Dismiss/soft-delete unapplied adjustment with reason (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final DeletePayrollAdjustmentDto deletePayrollAdjustmentDto = ; // DeletePayrollAdjustmentDto | 

try {
    api.payrollControllerDeleteAdjustment(id, deletePayrollAdjustmentDto);
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerDeleteAdjustment: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **deletePayrollAdjustmentDto** | [**DeletePayrollAdjustmentDto**](DeletePayrollAdjustmentDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **payrollControllerDownloadPayoutExport**
> payrollControllerDownloadPayoutExport(exportId, id)

Get signed download URL for payout export (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();
final String exportId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.payrollControllerDownloadPayoutExport(exportId, id);
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerDownloadPayoutExport: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **exportId** | **String**|  | 
 **id** | **String**|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **payrollControllerGeneratePayoutSheet**
> payrollControllerGeneratePayoutSheet(id, generatePayoutSheetDto)

Generate validated bank payout CSV export (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final GeneratePayoutSheetDto generatePayoutSheetDto = ; // GeneratePayoutSheetDto | 

try {
    api.payrollControllerGeneratePayoutSheet(id, generatePayoutSheetDto);
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerGeneratePayoutSheet: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **generatePayoutSheetDto** | [**GeneratePayoutSheetDto**](GeneratePayoutSheetDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **payrollControllerGetRun**
> payrollControllerGetRun(id)

Get payroll run and items (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.payrollControllerGetRun(id);
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerGetRun: $e\n');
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

# **payrollControllerGetRunChecks**
> payrollControllerGetRunChecks(id)

Run pre-lock validation checks (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.payrollControllerGetRunChecks(id);
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerGetRunChecks: $e\n');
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

# **payrollControllerListAdjustments**
> payrollControllerListAdjustments()

List payroll adjustments and unresolved markers (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();

try {
    api.payrollControllerListAdjustments();
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerListAdjustments: $e\n');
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

# **payrollControllerListPayoutExports**
> payrollControllerListPayoutExports(id)

List payout exports for run (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.payrollControllerListPayoutExports(id);
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerListPayoutExports: $e\n');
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

# **payrollControllerListRuns**
> payrollControllerListRuns()

List payroll runs (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();

try {
    api.payrollControllerListRuns();
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerListRuns: $e\n');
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

# **payrollControllerLockRun**
> payrollControllerLockRun(id, lockPayrollRunDto)

Atomically lock payroll run with snapshots and adjustments (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final LockPayrollRunDto lockPayrollRunDto = ; // LockPayrollRunDto | 

try {
    api.payrollControllerLockRun(id, lockPayrollRunDto);
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerLockRun: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **lockPayrollRunDto** | [**LockPayrollRunDto**](LockPayrollRunDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **payrollControllerMarkPaid**
> payrollControllerMarkPaid(id, markPayrollPaidDto)

Mark eligible positive-net payroll items PAID and cascade reimbursements (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final MarkPayrollPaidDto markPayrollPaidDto = ; // MarkPayrollPaidDto | 

try {
    api.payrollControllerMarkPaid(id, markPayrollPaidDto);
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerMarkPaid: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **markPayrollPaidDto** | [**MarkPayrollPaidDto**](MarkPayrollPaidDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **payrollControllerRecalculateRun**
> payrollControllerRecalculateRun(id)

Recalculate DRAFT payroll run (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.payrollControllerRecalculateRun(id);
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerRecalculateRun: $e\n');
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

# **payrollControllerUpdateAdjustment**
> payrollControllerUpdateAdjustment(id, updatePayrollAdjustmentDto)

Update unapplied adjustment or resolve 0-delta marker (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final UpdatePayrollAdjustmentDto updatePayrollAdjustmentDto = ; // UpdatePayrollAdjustmentDto | 

try {
    api.payrollControllerUpdateAdjustment(id, updatePayrollAdjustmentDto);
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerUpdateAdjustment: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **updatePayrollAdjustmentDto** | [**UpdatePayrollAdjustmentDto**](UpdatePayrollAdjustmentDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **payrollControllerUpdateItem**
> payrollControllerUpdateItem(id, updatePayrollItemDto)

Update DRAFT payroll item deductions (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayrollApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final UpdatePayrollItemDto updatePayrollItemDto = ; // UpdatePayrollItemDto | 

try {
    api.payrollControllerUpdateItem(id, updatePayrollItemDto);
} on DioException catch (e) {
    print('Exception when calling PayrollApi->payrollControllerUpdateItem: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **updatePayrollItemDto** | [**UpdatePayrollItemDto**](UpdatePayrollItemDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

