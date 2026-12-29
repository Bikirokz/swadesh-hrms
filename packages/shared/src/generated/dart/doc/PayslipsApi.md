# hrms_api_client.api.PayslipsApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**payslipControllerDownload**](PayslipsApi.md#payslipcontrollerdownload) | **GET** /api/v1/payslips/{id}/download | Get short-lived signed URL for own payslip PDF (or HR)
[**payslipControllerListOwn**](PayslipsApi.md#payslipcontrollerlistown) | **GET** /api/v1/payslips | List own published payslips
[**payslipControllerPublishPayslips**](PayslipsApi.md#payslipcontrollerpublishpayslips) | **POST** /api/v1/payroll/runs/{id}/publish-payslips | Generate and publish payslip PDFs for locked payroll run (HR only)


# **payslipControllerDownload**
> payslipControllerDownload(id, disposition)

Get short-lived signed URL for own payslip PDF (or HR)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayslipsApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final String disposition = disposition_example; // String | 

try {
    api.payslipControllerDownload(id, disposition);
} on DioException catch (e) {
    print('Exception when calling PayslipsApi->payslipControllerDownload: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **disposition** | **String**|  | [optional] 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **payslipControllerListOwn**
> payslipControllerListOwn(year)

List own published payslips

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayslipsApi();
final num year = 8.14; // num | 

try {
    api.payslipControllerListOwn(year);
} on DioException catch (e) {
    print('Exception when calling PayslipsApi->payslipControllerListOwn: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **year** | **num**|  | [optional] 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **payslipControllerPublishPayslips**
> payslipControllerPublishPayslips(id)

Generate and publish payslip PDFs for locked payroll run (HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getPayslipsApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.payslipControllerPublishPayslips(id);
} on DioException catch (e) {
    print('Exception when calling PayslipsApi->payslipControllerPublishPayslips: $e\n');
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

