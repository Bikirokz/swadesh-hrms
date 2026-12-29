# hrms_api_client.model.CreatePayrollAdjustmentDto

## Load the model package
```dart
import 'package:hrms_api_client/api.dart';
```

## Properties
Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**userId** | **String** |  | 
**sourceRunId** | **String** | Locked source run for post-lock carry-forward | [optional] 
**targetRunId** | **String** | Target DRAFT run | [optional] 
**kind** | **String** |  | 
**amount** | **num** | Signed amount in paise (positive) for EARNING/DEDUCTION. Ignored/forbidden for PAID_DAYS. | [optional] 
**paidDaysDelta** | **String** | Signed day fraction (max 2 decimals, non-zero) required for PAID_DAYS | [optional] 
**reason** | **String** |  | 

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)


