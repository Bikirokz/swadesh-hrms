# hrms_api_client.model.HrDashboardTilesDto

## Load the model package
```dart
import 'package:hrms_api_client/api.dart';
```

## Properties
Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**totalEmployees** | **num** |  | 
**activeEmployees** | **num** |  | 
**inactiveEmployees** | **num** |  | 
**todayPresent** | **num** |  | 
**todayAbsent** | **num** |  | 
**todayAbsentLabel** | **String** |  | 
**employeesOnLeaveToday** | **num** |  | 
**notWorkingToday** | **num** |  | 
**employedActiveToday** | **num** |  | 
**isTodayProvisional** | **bool** |  | 
**attendancePct** | **num** |  | 
**departmentDistribution** | [**BuiltList&lt;HrDashboardDeptCountDto&gt;**](HrDashboardDeptCountDto.md) |  | 
**monthlyAttendanceTrend** | [**BuiltList&lt;HrDashboardTrendPointDto&gt;**](HrDashboardTrendPointDto.md) |  | 
**pendingApprovals** | [**HrDashboardPendingApprovalsDto**](HrDashboardPendingApprovalsDto.md) |  | 
**monthlyPayrollSummary** | [**HrDashboardPayrollSummaryDto**](HrDashboardPayrollSummaryDto.md) |  | [optional] 
**monthlyReimbursementSummary** | [**HrDashboardReimbursementSummaryDto**](HrDashboardReimbursementSummaryDto.md) |  | 

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)


