# hrms_api_client.api.AuditLogsApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**auditControllerList**](AuditLogsApi.md#auditcontrollerlist) | **GET** /api/v1/audit-logs | List append-only audit logs (Admin only)


# **auditControllerList**
> AuditLogListResponseDto auditControllerList()

List append-only audit logs (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAuditLogsApi();

try {
    final response = api.auditControllerList();
    print(response);
} on DioException catch (e) {
    print('Exception when calling AuditLogsApi->auditControllerList: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

[**AuditLogListResponseDto**](AuditLogListResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

