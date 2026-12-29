# hrms_api_client.api.ReimbursementsApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**reimbursementControllerAddItem**](ReimbursementsApi.md#reimbursementcontrolleradditem) | **POST** /api/v1/reimbursements/{id}/items | Add line item with bill file to DRAFT claim
[**reimbursementControllerCancel**](ReimbursementsApi.md#reimbursementcontrollercancel) | **POST** /api/v1/reimbursements/{id}/cancel | Cancel own DRAFT or pending claim
[**reimbursementControllerCreateDraft**](ReimbursementsApi.md#reimbursementcontrollercreatedraft) | **POST** /api/v1/reimbursements | Create DRAFT reimbursement claim (RB-YYYYMM-####)
[**reimbursementControllerGetBillUrl**](ReimbursementsApi.md#reimbursementcontrollergetbillurl) | **GET** /api/v1/reimbursements/{id}/items/{itemId}/bill-url | Get short-lived signed URL for claim item bill
[**reimbursementControllerGetDetail**](ReimbursementsApi.md#reimbursementcontrollergetdetail) | **GET** /api/v1/reimbursements/{id} | Get claim detail with items and duplicate-bill flags
[**reimbursementControllerList**](ReimbursementsApi.md#reimbursementcontrollerlist) | **GET** /api/v1/reimbursements | List claims (mine, team for Manager, all for HR/Admin)
[**reimbursementControllerMarkPaid**](ReimbursementsApi.md#reimbursementcontrollermarkpaid) | **POST** /api/v1/reimbursements/{id}/mark-paid | Mark single APPROVED claim PAID (HR/Admin, not in payroll)
[**reimbursementControllerMarkPaidBulk**](ReimbursementsApi.md#reimbursementcontrollermarkpaidbulk) | **POST** /api/v1/reimbursements/mark-paid-bulk | Bulk mark APPROVED claims PAID (HR/Admin, atomic)
[**reimbursementControllerRemoveItem**](ReimbursementsApi.md#reimbursementcontrollerremoveitem) | **DELETE** /api/v1/reimbursements/{id}/items/{itemId} | Remove line item from DRAFT claim
[**reimbursementControllerSubmit**](ReimbursementsApi.md#reimbursementcontrollersubmit) | **POST** /api/v1/reimbursements/{id}/submit | Submit DRAFT claim for Manager -&gt; Admin approval
[**reimbursementControllerUpdateApprovedAmount**](ReimbursementsApi.md#reimbursementcontrollerupdateapprovedamount) | **PATCH** /api/v1/reimbursements/{id}/items/{itemId}/approve-amount | Adjust item approved amount (mandatory remark on reduction)


# **reimbursementControllerAddItem**
> reimbursementControllerAddItem(id, addReimbursementItemDto)

Add line item with bill file to DRAFT claim

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReimbursementsApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final AddReimbursementItemDto addReimbursementItemDto = ; // AddReimbursementItemDto | 

try {
    api.reimbursementControllerAddItem(id, addReimbursementItemDto);
} on DioException catch (e) {
    print('Exception when calling ReimbursementsApi->reimbursementControllerAddItem: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **addReimbursementItemDto** | [**AddReimbursementItemDto**](AddReimbursementItemDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **reimbursementControllerCancel**
> reimbursementControllerCancel(id)

Cancel own DRAFT or pending claim

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReimbursementsApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.reimbursementControllerCancel(id);
} on DioException catch (e) {
    print('Exception when calling ReimbursementsApi->reimbursementControllerCancel: $e\n');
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

# **reimbursementControllerCreateDraft**
> reimbursementControllerCreateDraft(createReimbursementDto)

Create DRAFT reimbursement claim (RB-YYYYMM-####)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReimbursementsApi();
final CreateReimbursementDto createReimbursementDto = ; // CreateReimbursementDto | 

try {
    api.reimbursementControllerCreateDraft(createReimbursementDto);
} on DioException catch (e) {
    print('Exception when calling ReimbursementsApi->reimbursementControllerCreateDraft: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **createReimbursementDto** | [**CreateReimbursementDto**](CreateReimbursementDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **reimbursementControllerGetBillUrl**
> reimbursementControllerGetBillUrl(itemId, id)

Get short-lived signed URL for claim item bill

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReimbursementsApi();
final String itemId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.reimbursementControllerGetBillUrl(itemId, id);
} on DioException catch (e) {
    print('Exception when calling ReimbursementsApi->reimbursementControllerGetBillUrl: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **itemId** | **String**|  | 
 **id** | **String**|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **reimbursementControllerGetDetail**
> reimbursementControllerGetDetail(id)

Get claim detail with items and duplicate-bill flags

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReimbursementsApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.reimbursementControllerGetDetail(id);
} on DioException catch (e) {
    print('Exception when calling ReimbursementsApi->reimbursementControllerGetDetail: $e\n');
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

# **reimbursementControllerList**
> reimbursementControllerList()

List claims (mine, team for Manager, all for HR/Admin)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReimbursementsApi();

try {
    api.reimbursementControllerList();
} on DioException catch (e) {
    print('Exception when calling ReimbursementsApi->reimbursementControllerList: $e\n');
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

# **reimbursementControllerMarkPaid**
> reimbursementControllerMarkPaid(id, markPaidDto)

Mark single APPROVED claim PAID (HR/Admin, not in payroll)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReimbursementsApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final MarkPaidDto markPaidDto = ; // MarkPaidDto | 

try {
    api.reimbursementControllerMarkPaid(id, markPaidDto);
} on DioException catch (e) {
    print('Exception when calling ReimbursementsApi->reimbursementControllerMarkPaid: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **markPaidDto** | [**MarkPaidDto**](MarkPaidDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **reimbursementControllerMarkPaidBulk**
> reimbursementControllerMarkPaidBulk(markPaidBulkDto)

Bulk mark APPROVED claims PAID (HR/Admin, atomic)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReimbursementsApi();
final MarkPaidBulkDto markPaidBulkDto = ; // MarkPaidBulkDto | 

try {
    api.reimbursementControllerMarkPaidBulk(markPaidBulkDto);
} on DioException catch (e) {
    print('Exception when calling ReimbursementsApi->reimbursementControllerMarkPaidBulk: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **markPaidBulkDto** | [**MarkPaidBulkDto**](MarkPaidBulkDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **reimbursementControllerRemoveItem**
> reimbursementControllerRemoveItem(itemId, id)

Remove line item from DRAFT claim

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReimbursementsApi();
final String itemId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.reimbursementControllerRemoveItem(itemId, id);
} on DioException catch (e) {
    print('Exception when calling ReimbursementsApi->reimbursementControllerRemoveItem: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **itemId** | **String**|  | 
 **id** | **String**|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **reimbursementControllerSubmit**
> reimbursementControllerSubmit(id)

Submit DRAFT claim for Manager -> Admin approval

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReimbursementsApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.reimbursementControllerSubmit(id);
} on DioException catch (e) {
    print('Exception when calling ReimbursementsApi->reimbursementControllerSubmit: $e\n');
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

# **reimbursementControllerUpdateApprovedAmount**
> reimbursementControllerUpdateApprovedAmount(itemId, id, updateApprovedAmountDto)

Adjust item approved amount (mandatory remark on reduction)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getReimbursementsApi();
final String itemId = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final UpdateApprovedAmountDto updateApprovedAmountDto = ; // UpdateApprovedAmountDto | 

try {
    api.reimbursementControllerUpdateApprovedAmount(itemId, id, updateApprovedAmountDto);
} on DioException catch (e) {
    print('Exception when calling ReimbursementsApi->reimbursementControllerUpdateApprovedAmount: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **itemId** | **String**|  | 
 **id** | **String**|  | 
 **updateApprovedAmountDto** | [**UpdateApprovedAmountDto**](UpdateApprovedAmountDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

