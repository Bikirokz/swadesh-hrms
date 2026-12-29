# hrms_api_client.model.LoginResponseDto

## Load the model package
```dart
import 'package:hrms_api_client/api.dart';
```

## Properties
Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**accessToken** | **String** |  | 
**tokenType** | **String** |  | 
**expiresIn** | **num** |  | 
**refreshToken** | **String** | Returned for mobile clients only | [optional] 
**csrfToken** | **String** | Returned for web clients (double-submit CSRF) | [optional] 
**mustChangePassword** | **bool** |  | 
**locationConsentRequired** | **bool** |  | 
**user** | [**LoginUserDto**](LoginUserDto.md) |  | 

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)


