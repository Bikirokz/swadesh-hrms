# hrms_api_client.api.HealthApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**healthControllerGetHealth**](HealthApi.md#healthcontrollergethealth) | **GET** /api/v1/health | Check API, PostgreSQL, Redis and MinIO/S3 health


# **healthControllerGetHealth**
> HealthResponseDto healthControllerGetHealth()

Check API, PostgreSQL, Redis and MinIO/S3 health

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getHealthApi();

try {
    final response = api.healthControllerGetHealth();
    print(response);
} on DioException catch (e) {
    print('Exception when calling HealthApi->healthControllerGetHealth: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

[**HealthResponseDto**](HealthResponseDto.md)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

