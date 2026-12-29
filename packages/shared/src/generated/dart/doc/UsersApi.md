# hrms_api_client.api.UsersApi

## Load the API package
```dart
import 'package:hrms_api_client/api.dart';
```

All URIs are relative to *http://localhost*

Method | HTTP request | Description
------------- | ------------- | -------------
[**usersControllerActivate**](UsersApi.md#userscontrolleractivate) | **POST** /api/v1/users/{id}/activate | Reactivate employee (Admin only)
[**usersControllerCreate**](UsersApi.md#userscontrollercreate) | **POST** /api/v1/users | Create a new employee (Admin only)
[**usersControllerDeactivate**](UsersApi.md#userscontrollerdeactivate) | **POST** /api/v1/users/{id}/deactivate | Deactivate employee and revoke sessions (Admin only)
[**usersControllerGetById**](UsersApi.md#userscontrollergetbyid) | **GET** /api/v1/users/{id} | Get employee profile (Admin/HR full; Manager direct report basic only)
[**usersControllerGetImportTemplate**](UsersApi.md#userscontrollergetimporttemplate) | **GET** /api/v1/users/import/template | Download employee CSV import template (Admin only)
[**usersControllerGetUserLocations**](UsersApi.md#userscontrollergetuserlocations) | **GET** /api/v1/users/{id}/locations | Get employee primary and extra punch locations (HR/Admin)
[**usersControllerImportUsers**](UsersApi.md#userscontrollerimportusers) | **POST** /api/v1/users/import | Bulk import employees from CSV (Admin only)
[**usersControllerList**](UsersApi.md#userscontrollerlist) | **GET** /api/v1/users | List employees with filters (Admin/HR only)
[**usersControllerListDirectReports**](UsersApi.md#userscontrollerlistdirectreports) | **GET** /api/v1/users/direct-reports | List direct reports with basic fields only
[**usersControllerRemove**](UsersApi.md#userscontrollerremove) | **DELETE** /api/v1/users/{id} | Soft-delete employee (Admin only)
[**usersControllerResetPassword**](UsersApi.md#userscontrollerresetpassword) | **POST** /api/v1/users/{id}/reset-password | Admin reset of employee password (returns temp once)
[**usersControllerUpdate**](UsersApi.md#userscontrollerupdate) | **PATCH** /api/v1/users/{id} | Update employee profile fields (Admin only; rejects status)
[**usersControllerUpdateBankDetails**](UsersApi.md#userscontrollerupdatebankdetails) | **PATCH** /api/v1/users/{id}/bank-details | Update encrypted employee bank details (HR/Admin only)
[**usersControllerUpdateUserLocations**](UsersApi.md#userscontrollerupdateuserlocations) | **PUT** /api/v1/users/{id}/locations | Replace extra allowed punch locations (Admin only)


# **usersControllerActivate**
> usersControllerActivate(id)

Reactivate employee (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getUsersApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.usersControllerActivate(id);
} on DioException catch (e) {
    print('Exception when calling UsersApi->usersControllerActivate: $e\n');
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

# **usersControllerCreate**
> usersControllerCreate(createUserDto)

Create a new employee (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getUsersApi();
final CreateUserDto createUserDto = ; // CreateUserDto | 

try {
    api.usersControllerCreate(createUserDto);
} on DioException catch (e) {
    print('Exception when calling UsersApi->usersControllerCreate: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **createUserDto** | [**CreateUserDto**](CreateUserDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **usersControllerDeactivate**
> usersControllerDeactivate(id, deactivateUserDto)

Deactivate employee and revoke sessions (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getUsersApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final DeactivateUserDto deactivateUserDto = ; // DeactivateUserDto | 

try {
    api.usersControllerDeactivate(id, deactivateUserDto);
} on DioException catch (e) {
    print('Exception when calling UsersApi->usersControllerDeactivate: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **deactivateUserDto** | [**DeactivateUserDto**](DeactivateUserDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **usersControllerGetById**
> usersControllerGetById(id)

Get employee profile (Admin/HR full; Manager direct report basic only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getUsersApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.usersControllerGetById(id);
} on DioException catch (e) {
    print('Exception when calling UsersApi->usersControllerGetById: $e\n');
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

# **usersControllerGetImportTemplate**
> usersControllerGetImportTemplate()

Download employee CSV import template (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getUsersApi();

try {
    api.usersControllerGetImportTemplate();
} on DioException catch (e) {
    print('Exception when calling UsersApi->usersControllerGetImportTemplate: $e\n');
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

# **usersControllerGetUserLocations**
> usersControllerGetUserLocations(id)

Get employee primary and extra punch locations (HR/Admin)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getUsersApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.usersControllerGetUserLocations(id);
} on DioException catch (e) {
    print('Exception when calling UsersApi->usersControllerGetUserLocations: $e\n');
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

# **usersControllerImportUsers**
> usersControllerImportUsers()

Bulk import employees from CSV (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getUsersApi();

try {
    api.usersControllerImportUsers();
} on DioException catch (e) {
    print('Exception when calling UsersApi->usersControllerImportUsers: $e\n');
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

# **usersControllerList**
> usersControllerList()

List employees with filters (Admin/HR only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getUsersApi();

try {
    api.usersControllerList();
} on DioException catch (e) {
    print('Exception when calling UsersApi->usersControllerList: $e\n');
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

# **usersControllerListDirectReports**
> usersControllerListDirectReports()

List direct reports with basic fields only

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getUsersApi();

try {
    api.usersControllerListDirectReports();
} on DioException catch (e) {
    print('Exception when calling UsersApi->usersControllerListDirectReports: $e\n');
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

# **usersControllerRemove**
> usersControllerRemove(id)

Soft-delete employee (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getUsersApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 

try {
    api.usersControllerRemove(id);
} on DioException catch (e) {
    print('Exception when calling UsersApi->usersControllerRemove: $e\n');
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

# **usersControllerResetPassword**
> usersControllerResetPassword(id, adminResetPasswordDto)

Admin reset of employee password (returns temp once)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getUsersApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final AdminResetPasswordDto adminResetPasswordDto = ; // AdminResetPasswordDto | 

try {
    api.usersControllerResetPassword(id, adminResetPasswordDto);
} on DioException catch (e) {
    print('Exception when calling UsersApi->usersControllerResetPassword: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **adminResetPasswordDto** | [**AdminResetPasswordDto**](AdminResetPasswordDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **usersControllerUpdate**
> usersControllerUpdate(id, updateUserDto)

Update employee profile fields (Admin only; rejects status)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getUsersApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final UpdateUserDto updateUserDto = ; // UpdateUserDto | 

try {
    api.usersControllerUpdate(id, updateUserDto);
} on DioException catch (e) {
    print('Exception when calling UsersApi->usersControllerUpdate: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **updateUserDto** | [**UpdateUserDto**](UpdateUserDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **usersControllerUpdateBankDetails**
> usersControllerUpdateBankDetails(id, updateBankDetailsDto)

Update encrypted employee bank details (HR/Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getUsersApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final UpdateBankDetailsDto updateBankDetailsDto = ; // UpdateBankDetailsDto | 

try {
    api.usersControllerUpdateBankDetails(id, updateBankDetailsDto);
} on DioException catch (e) {
    print('Exception when calling UsersApi->usersControllerUpdateBankDetails: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **updateBankDetailsDto** | [**UpdateBankDetailsDto**](UpdateBankDetailsDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **usersControllerUpdateUserLocations**
> usersControllerUpdateUserLocations(id, updateUserLocationsDto)

Replace extra allowed punch locations (Admin only)

### Example
```dart
import 'package:hrms_api_client/api.dart';

final api = HrmsApiClient().getUsersApi();
final String id = 38400000-8cf0-11bd-b23e-10b96e4ef00d; // String | 
final UpdateUserLocationsDto updateUserLocationsDto = ; // UpdateUserLocationsDto | 

try {
    api.usersControllerUpdateUserLocations(id, updateUserLocationsDto);
} on DioException catch (e) {
    print('Exception when calling UsersApi->usersControllerUpdateUserLocations: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **id** | **String**|  | 
 **updateUserLocationsDto** | [**UpdateUserLocationsDto**](UpdateUserLocationsDto.md)|  | 

### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

