# hrms_api_client.api.MeApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**meControllerGetMe**](MeApi.md#mecontrollergetme) | **GET** /api/v1/me | Get authenticated employee profile (masked bank)
[**meControllerUpdateDeviceToken**](MeApi.md#mecontrollerupdatedevicetoken) | **PUT** /api/v1/me/device-token | Register/update FCM push device token
[**meControllerUpdateProfile**](MeApi.md#mecontrollerupdateprofile) | **PATCH** /api/v1/me/profile | Update own emergency contact fields only


# **meControllerGetMe**
> meControllerGetMe()

Get authenticated employee profile (masked bank)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getMeApi();

try {
    api.meControllerGetMe();
} on DioException catch (e) {
    print('Exception when calling MeApi->meControllerGetMe: $e\n');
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

# **meControllerUpdateDeviceToken**
> meControllerUpdateDeviceToken(updateDeviceTokenDto)

Register/update FCM push device token

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getMeApi();
final UpdateDeviceTokenDto updateDeviceTokenDto = ; // UpdateDeviceTokenDto | 

try {
    api.meControllerUpdateDeviceToken(updateDeviceTokenDto);
} on DioException catch (e) {
    print('Exception when calling MeApi->meControllerUpdateDeviceToken: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **updateDeviceTokenDto** | [**UpdateDeviceTokenDto**](UpdateDeviceTokenDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **meControllerUpdateProfile**
> meControllerUpdateProfile(updateEmergencyContactDto)

Update own emergency contact fields only

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getMeApi();
final UpdateEmergencyContactDto updateEmergencyContactDto = ; // UpdateEmergencyContactDto | 

try {
    api.meControllerUpdateProfile(updateEmergencyContactDto);
} on DioException catch (e) {
    print('Exception when calling MeApi->meControllerUpdateProfile: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **updateEmergencyContactDto** | [**UpdateEmergencyContactDto**](UpdateEmergencyContactDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

