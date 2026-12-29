# hrms_api_client.model.CreateSalaryStructureDto

## Load the model package
```dart
import 'package:hrms_api_client/api.dart';
```

## Properties
Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**userId** | **String** |  | 
**effectiveFrom** | **String** |  | 
**basic** | **num** | Basic monthly pay in paise | 
**hra** | **num** | HRA monthly pay in paise | 
**otherAllowances** | [**BuiltList&lt;AllowanceItemDto&gt;**](AllowanceItemDto.md) |  | [optional] [default to ListBuilder()]
**pfApplicable** | **bool** |  | [optional] [default to false]
**esiApplicable** | **bool** |  | [optional] [default to false]
**ptApplicable** | **bool** |  | [optional] [default to false]
**pfMonthly** | **num** | HR-entered monthly PF in paise | [optional] [default to 0]
**esiMonthly** | **num** | HR-entered monthly ESI in paise | [optional] [default to 0]
**ptMonthly** | **num** | HR-entered monthly PT in paise | [optional] [default to 0]
**tdsMonthly** | **num** | HR-entered monthly TDS in paise | [optional] [default to 0]

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)


