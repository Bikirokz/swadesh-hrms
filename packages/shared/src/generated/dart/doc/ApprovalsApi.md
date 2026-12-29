# hrms_api_client.api.ApprovalsApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**approvalsControllerApprove**](ApprovalsApi.md#approvalscontrollerapprove) | **POST** /api/v1/approvals/{id}/approve | Approve current step (row-locked, no self-approval)
[**approvalsControllerGetDetail**](ApprovalsApi.md#approvalscontrollergetdetail) | **GET** /api/v1/approvals/{id} | Get approval steps and audit-derived history
[**approvalsControllerListOverview**](ApprovalsApi.md#approvalscontrollerlistoverview) | **GET** /api/v1/approvals/overview | Read-only overview of all pending approvals (HR/Admin)
[**approvalsControllerListPending**](ApprovalsApi.md#approvalscontrollerlistpending) | **GET** /api/v1/approvals/pending | List caller actionable pending approvals with age
[**approvalsControllerListUnassigned**](ApprovalsApi.md#approvalscontrollerlistunassigned) | **GET** /api/v1/approvals/unassigned | List unassigned pending approvals (Admin only)
[**approvalsControllerReassign**](ApprovalsApi.md#approvalscontrollerreassign) | **POST** /api/v1/approvals/{id}/reassign | Reassign pending approval step (Admin only)
[**approvalsControllerReject**](ApprovalsApi.md#approvalscontrollerreject) | **POST** /api/v1/approvals/{id}/reject | Reject current step (comment mandatory)


# **approvalsControllerApprove**
> approvalsControllerApprove(id, approvalDecisionDto)

Approve current step (row-locked, no self-approval)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getApprovalsApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final ApprovalDecisionDto approvalDecisionDto = ; // ApprovalDecisionDto | 

try {
    api.approvalsControllerApprove(id, approvalDecisionDto);
} on DioException catch (e) {
    print('Exception when calling ApprovalsApi->approvalsControllerApprove: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **approvalDecisionDto** | [**ApprovalDecisionDto**](ApprovalDecisionDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **approvalsControllerGetDetail**
> approvalsControllerGetDetail(id)

Get approval steps and audit-derived history

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getApprovalsApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.approvalsControllerGetDetail(id);
} on DioException catch (e) {
    print('Exception when calling ApprovalsApi->approvalsControllerGetDetail: $e\n');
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

# **approvalsControllerListOverview**
> approvalsControllerListOverview()

Read-only overview of all pending approvals (HR/Admin)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getApprovalsApi();

try {
    api.approvalsControllerListOverview();
} on DioException catch (e) {
    print('Exception when calling ApprovalsApi->approvalsControllerListOverview: $e\n');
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

# **approvalsControllerListPending**
> approvalsControllerListPending()

List caller actionable pending approvals with age

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getApprovalsApi();

try {
    api.approvalsControllerListPending();
} on DioException catch (e) {
    print('Exception when calling ApprovalsApi->approvalsControllerListPending: $e\n');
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

# **approvalsControllerListUnassigned**
> approvalsControllerListUnassigned()

List unassigned pending approvals (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getApprovalsApi();

try {
    api.approvalsControllerListUnassigned();
} on DioException catch (e) {
    print('Exception when calling ApprovalsApi->approvalsControllerListUnassigned: $e\n');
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

# **approvalsControllerReassign**
> approvalsControllerReassign(id, reassignApprovalDto)

Reassign pending approval step (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getApprovalsApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final ReassignApprovalDto reassignApprovalDto = ; // ReassignApprovalDto | 

try {
    api.approvalsControllerReassign(id, reassignApprovalDto);
} on DioException catch (e) {
    print('Exception when calling ApprovalsApi->approvalsControllerReassign: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **reassignApprovalDto** | [**ReassignApprovalDto**](ReassignApprovalDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **approvalsControllerReject**
> approvalsControllerReject(id, approvalDecisionDto)

Reject current step (comment mandatory)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getApprovalsApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final ApprovalDecisionDto approvalDecisionDto = ; // ApprovalDecisionDto | 

try {
    api.approvalsControllerReject(id, approvalDecisionDto);
} on DioException catch (e) {
    print('Exception when calling ApprovalsApi->approvalsControllerReject: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **approvalDecisionDto** | [**ApprovalDecisionDto**](ApprovalDecisionDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

