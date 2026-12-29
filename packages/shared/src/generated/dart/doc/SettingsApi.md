# hrms_api_client.api.SettingsApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**settingsControllerList**](SettingsApi.md#settingscontrollerlist) | **GET** /api/v1/settings | List all system settings (Admin only)
[**settingsControllerUpdate**](SettingsApi.md#settingscontrollerupdate) | **PATCH** /api/v1/settings | Update one or more system settings (Admin only)


# **settingsControllerList**
> SettingsListResponseDto settingsControllerList()

List all system settings (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getSettingsApi();

try {
    final response = api.settingsControllerList();
    print(response);
} on DioException catch (e) {
    print('Exception when calling SettingsApi->settingsControllerList: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

[**SettingsListResponseDto**](SettingsListResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **settingsControllerUpdate**
> SettingsListResponseDto settingsControllerUpdate(updateSettingsDto)

Update one or more system settings (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getSettingsApi();
final UpdateSettingsDto updateSettingsDto = ; // UpdateSettingsDto | 

try {
    final response = api.settingsControllerUpdate(updateSettingsDto);
    print(response);
} on DioException catch (e) {
    print('Exception when calling SettingsApi->settingsControllerUpdate: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **updateSettingsDto** | [**UpdateSettingsDto**](UpdateSettingsDto.md)|  | 

### Return type

[**SettingsListResponseDto**](SettingsListResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

