# hrms_api_client.api.AuthApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**authControllerAcceptLocationConsent**](AuthApi.md#authcontrolleracceptlocationconsent) | **POST** /api/v1/auth/accept-location-consent | Record foreground location collection consent
[**authControllerChangePassword**](AuthApi.md#authcontrollerchangepassword) | **POST** /api/v1/auth/change-password | Change password for authenticated user
[**authControllerForgotPassword**](AuthApi.md#authcontrollerforgotpassword) | **POST** /api/v1/auth/forgot-password | Request password reset OTP (generic response)
[**authControllerLogin**](AuthApi.md#authcontrollerlogin) | **POST** /api/v1/auth/login | Authenticate with employee code and password
[**authControllerLogout**](AuthApi.md#authcontrollerlogout) | **POST** /api/v1/auth/logout | Revoke refresh token family and clear session cookies
[**authControllerRefresh**](AuthApi.md#authcontrollerrefresh) | **POST** /api/v1/auth/refresh | Rotate refresh token and issue a new access token
[**authControllerResetPassword**](AuthApi.md#authcontrollerresetpassword) | **POST** /api/v1/auth/reset-password | Complete password reset using verified reset token
[**authControllerVerifyOtp**](AuthApi.md#authcontrollerverifyotp) | **POST** /api/v1/auth/verify-otp | Verify password reset OTP (max 3 attempts)


# **authControllerAcceptLocationConsent**
> LocationConsentResponseDto authControllerAcceptLocationConsent()

Record foreground location collection consent

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAuthApi();

try {
    final response = api.authControllerAcceptLocationConsent();
    print(response);
} on DioException catch (e) {
    print('Exception when calling AuthApi->authControllerAcceptLocationConsent: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

[**LocationConsentResponseDto**](LocationConsentResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **authControllerChangePassword**
> MessageResponseDto authControllerChangePassword(changePasswordDto)

Change password for authenticated user

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAuthApi();
final ChangePasswordDto changePasswordDto = ; // ChangePasswordDto | 

try {
    final response = api.authControllerChangePassword(changePasswordDto);
    print(response);
} on DioException catch (e) {
    print('Exception when calling AuthApi->authControllerChangePassword: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **changePasswordDto** | [**ChangePasswordDto**](ChangePasswordDto.md)|  | 

### Return type

[**MessageResponseDto**](MessageResponseDto.md)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **authControllerForgotPassword**
> MessageResponseDto authControllerForgotPassword(forgotPasswordDto)

Request password reset OTP (generic response)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAuthApi();
final ForgotPasswordDto forgotPasswordDto = ; // ForgotPasswordDto | 

try {
    final response = api.authControllerForgotPassword(forgotPasswordDto);
    print(response);
} on DioException catch (e) {
    print('Exception when calling AuthApi->authControllerForgotPassword: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **forgotPasswordDto** | [**ForgotPasswordDto**](ForgotPasswordDto.md)|  | 

### Return type

[**MessageResponseDto**](MessageResponseDto.md)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **authControllerLogin**
> LoginResponseDto authControllerLogin(loginDto)

Authenticate with employee code and password

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAuthApi();
final LoginDto loginDto = ; // LoginDto | 

try {
    final response = api.authControllerLogin(loginDto);
    print(response);
} on DioException catch (e) {
    print('Exception when calling AuthApi->authControllerLogin: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **loginDto** | [**LoginDto**](LoginDto.md)|  | 

### Return type

[**LoginResponseDto**](LoginResponseDto.md)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **authControllerLogout**
> MessageResponseDto authControllerLogout(logoutDto)

Revoke refresh token family and clear session cookies

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAuthApi();
final LogoutDto logoutDto = ; // LogoutDto | 

try {
    final response = api.authControllerLogout(logoutDto);
    print(response);
} on DioException catch (e) {
    print('Exception when calling AuthApi->authControllerLogout: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **logoutDto** | [**LogoutDto**](LogoutDto.md)|  | 

### Return type

[**MessageResponseDto**](MessageResponseDto.md)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **authControllerRefresh**
> LoginResponseDto authControllerRefresh(refreshDto)

Rotate refresh token and issue a new access token

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAuthApi();
final RefreshDto refreshDto = ; // RefreshDto | 

try {
    final response = api.authControllerRefresh(refreshDto);
    print(response);
} on DioException catch (e) {
    print('Exception when calling AuthApi->authControllerRefresh: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **refreshDto** | [**RefreshDto**](RefreshDto.md)|  | 

### Return type

[**LoginResponseDto**](LoginResponseDto.md)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **authControllerResetPassword**
> MessageResponseDto authControllerResetPassword(resetPasswordDto)

Complete password reset using verified reset token

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAuthApi();
final ResetPasswordDto resetPasswordDto = ; // ResetPasswordDto | 

try {
    final response = api.authControllerResetPassword(resetPasswordDto);
    print(response);
} on DioException catch (e) {
    print('Exception when calling AuthApi->authControllerResetPassword: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **resetPasswordDto** | [**ResetPasswordDto**](ResetPasswordDto.md)|  | 

### Return type

[**MessageResponseDto**](MessageResponseDto.md)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **authControllerVerifyOtp**
> VerifyOtpResponseDto authControllerVerifyOtp(verifyOtpDto)

Verify password reset OTP (max 3 attempts)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getAuthApi();
final VerifyOtpDto verifyOtpDto = ; // VerifyOtpDto | 

try {
    final response = api.authControllerVerifyOtp(verifyOtpDto);
    print(response);
} on DioException catch (e) {
    print('Exception when calling AuthApi->authControllerVerifyOtp: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **verifyOtpDto** | [**VerifyOtpDto**](VerifyOtpDto.md)|  | 

### Return type

[**VerifyOtpResponseDto**](VerifyOtpResponseDto.md)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

