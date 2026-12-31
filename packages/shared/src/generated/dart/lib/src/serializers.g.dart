// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'serializers.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

Serializers _$serializers = (new Serializers().toBuilder()
      ..add(AddReimbursementItemDto.serializer)
      ..add(AddReimbursementItemDtoCategoryEnum.serializer)
      ..add(AdjustLeaveBalanceDto.serializer)
      ..add(AdminResetPasswordDto.serializer)
      ..add(AllowanceItemDto.serializer)
      ..add(ApprovalDecisionDto.serializer)
      ..add(AttendanceDetailReportResponseDto.serializer)
      ..add(AttendanceDetailRowDto.serializer)
      ..add(AttendanceDetailRowDtoSource_Enum.serializer)
      ..add(AttendanceDetailRowDtoStatusEnum.serializer)
      ..add(AttendanceRecordDto.serializer)
      ..add(AttendanceRecordDtoStatusEnum.serializer)
      ..add(AttendanceSummaryDto.serializer)
      ..add(AuditLogListResponseDto.serializer)
      ..add(ChangePasswordDto.serializer)
      ..add(CorrectAttendanceDto.serializer)
      ..add(CorrectAttendanceDtoStatusEnum.serializer)
      ..add(CreateCorrectionDto.serializer)
      ..add(CreateDepartmentDto.serializer)
      ..add(CreateHolidayDto.serializer)
      ..add(CreateLeaveRequestDto.serializer)
      ..add(CreateLeaveRequestDtoHalfDaySessionEnum.serializer)
      ..add(CreateLeaveTypeDto.serializer)
      ..add(CreateLeaveTypeDtoAccrualFrequencyEnum.serializer)
      ..add(CreateLocationDto.serializer)
      ..add(CreatePayrollAdjustmentDto.serializer)
      ..add(CreatePayrollAdjustmentDtoKindEnum.serializer)
      ..add(CreatePayrollRunDto.serializer)
      ..add(CreateReimbursementDto.serializer)
      ..add(CreateSalaryStructureDto.serializer)
      ..add(CreateUserDto.serializer)
      ..add(CreateUserDtoDefaultWeeklyOffDayEnum.serializer)
      ..add(CreateUserDtoRoleEnum.serializer)
      ..add(CreateWeekoffRequestDto.serializer)
      ..add(DeactivateUserDto.serializer)
      ..add(DeductionItemDto.serializer)
      ..add(DeletePayrollAdjustmentDto.serializer)
      ..add(DepartmentListResponseDto.serializer)
      ..add(DepartmentResponseDto.serializer)
      ..add(ForgotPasswordDto.serializer)
      ..add(GeneratePayoutSheetDto.serializer)
      ..add(GeneratePayoutSheetDtoPaymentModeEnum.serializer)
      ..add(HealthChecksDto.serializer)
      ..add(HealthChecksDtoMinioEnum.serializer)
      ..add(HealthChecksDtoPostgresEnum.serializer)
      ..add(HealthChecksDtoRedisEnum.serializer)
      ..add(HealthResponseDto.serializer)
      ..add(HealthResponseDtoStatusEnum.serializer)
      ..add(HrDashboardDeptCountDto.serializer)
      ..add(HrDashboardFiltersDto.serializer)
      ..add(HrDashboardPayrollSummaryDto.serializer)
      ..add(HrDashboardPayrollSummaryDtoScopeEnum.serializer)
      ..add(HrDashboardPayrollSummaryDtoStatusEnum.serializer)
      ..add(HrDashboardPendingApprovalsDto.serializer)
      ..add(HrDashboardReimbursementSummaryDto.serializer)
      ..add(HrDashboardResponseDto.serializer)
      ..add(HrDashboardTilesDto.serializer)
      ..add(HrDashboardTrendPointDto.serializer)
      ..add(LeaveDetailReportResponseDto.serializer)
      ..add(LeaveDetailRowDto.serializer)
      ..add(LeaveDetailRowDtoHalfDaySessionEnum.serializer)
      ..add(LeaveDetailRowDtoStatusEnum.serializer)
      ..add(LocationConsentResponseDto.serializer)
      ..add(LocationListResponseDto.serializer)
      ..add(LocationResponseDto.serializer)
      ..add(LockPayrollRunDto.serializer)
      ..add(LoginDto.serializer)
      ..add(LoginDtoClientEnum.serializer)
      ..add(LoginResponseDto.serializer)
      ..add(LoginUserDto.serializer)
      ..add(LogoutDto.serializer)
      ..add(MarkPaidBulkDto.serializer)
      ..add(MarkPaidDto.serializer)
      ..add(MarkPayrollPaidDto.serializer)
      ..add(MessageResponseDto.serializer)
      ..add(NonWorkingDayPunchRowDto.serializer)
      ..add(NonWorkingDayPunchRowDtoClassificationEnum.serializer)
      ..add(NonWorkingDayPunchRowDtoSource_Enum.serializer)
      ..add(NonWorkingDayPunchesReportResponseDto.serializer)
      ..add(PunchDto.serializer)
      ..add(PunchDtoSource_Enum.serializer)
      ..add(ReassignApprovalDto.serializer)
      ..add(RefreshDto.serializer)
      ..add(RefreshDtoClientEnum.serializer)
      ..add(ReimbursementDetailReportResponseDto.serializer)
      ..add(ReimbursementDetailRowDto.serializer)
      ..add(ReimbursementDetailRowDtoPaymentRouteEnum.serializer)
      ..add(ReimbursementDetailRowDtoStatusEnum.serializer)
      ..add(ReportErrorResponseDto.serializer)
      ..add(ResetPasswordDto.serializer)
      ..add(RevokeLeaveDto.serializer)
      ..add(RevokeWeekoffDto.serializer)
      ..add(SettingsItemDto.serializer)
      ..add(SettingsListResponseDto.serializer)
      ..add(UpdateApprovedAmountDto.serializer)
      ..add(UpdateBankDetailsDto.serializer)
      ..add(UpdateDepartmentDto.serializer)
      ..add(UpdateDeviceTokenDto.serializer)
      ..add(UpdateDocumentMetadataDto.serializer)
      ..add(UpdateDocumentMetadataDtoCategoryEnum.serializer)
      ..add(UpdateEmergencyContactDto.serializer)
      ..add(UpdateHolidayDto.serializer)
      ..add(UpdateLeaveTypeDto.serializer)
      ..add(UpdateLeaveTypeDtoAccrualFrequencyEnum.serializer)
      ..add(UpdateLocationDto.serializer)
      ..add(UpdatePayrollAdjustmentDto.serializer)
      ..add(UpdatePayrollItemDto.serializer)
      ..add(UpdateSettingsDto.serializer)
      ..add(UpdateUserDto.serializer)
      ..add(UpdateUserDtoDefaultWeeklyOffDayEnum.serializer)
      ..add(UpdateUserDtoRoleEnum.serializer)
      ..add(UpdateUserLocationsDto.serializer)
      ..add(VerifyOtpDto.serializer)
      ..add(VerifyOtpResponseDto.serializer)
      ..addBuilderFactory(
          const FullType(BuiltList, const [const FullType(AllowanceItemDto)]),
          () => new ListBuilder<AllowanceItemDto>())
      ..addBuilderFactory(
          const FullType(
              BuiltList, const [const FullType(AttendanceDetailRowDto)]),
          () => new ListBuilder<AttendanceDetailRowDto>())
      ..addBuilderFactory(
          const FullType(BuiltList, const [const FullType(DeductionItemDto)]),
          () => new ListBuilder<DeductionItemDto>())
      ..addBuilderFactory(
          const FullType(
              BuiltList, const [const FullType(DepartmentResponseDto)]),
          () => new ListBuilder<DepartmentResponseDto>())
      ..addBuilderFactory(
          const FullType(
              BuiltList, const [const FullType(HrDashboardDeptCountDto)]),
          () => new ListBuilder<HrDashboardDeptCountDto>())
      ..addBuilderFactory(
          const FullType(
              BuiltList, const [const FullType(HrDashboardTrendPointDto)]),
          () => new ListBuilder<HrDashboardTrendPointDto>())
      ..addBuilderFactory(
          const FullType(BuiltList, const [const FullType(JsonObject)]),
          () => new ListBuilder<JsonObject>())
      ..addBuilderFactory(
          const FullType(BuiltList, const [const FullType(LeaveDetailRowDto)]),
          () => new ListBuilder<LeaveDetailRowDto>())
      ..addBuilderFactory(
          const FullType(
              BuiltList, const [const FullType(LocationResponseDto)]),
          () => new ListBuilder<LocationResponseDto>())
      ..addBuilderFactory(
          const FullType(
              BuiltList, const [const FullType(NonWorkingDayPunchRowDto)]),
          () => new ListBuilder<NonWorkingDayPunchRowDto>())
      ..addBuilderFactory(
          const FullType(
              BuiltList, const [const FullType(ReimbursementDetailRowDto)]),
          () => new ListBuilder<ReimbursementDetailRowDto>())
      ..addBuilderFactory(
          const FullType(BuiltList, const [const FullType(SettingsItemDto)]),
          () => new ListBuilder<SettingsItemDto>())
      ..addBuilderFactory(
          const FullType(BuiltList, const [const FullType(String)]),
          () => new ListBuilder<String>())
      ..addBuilderFactory(
          const FullType(BuiltList, const [const FullType(String)]),
          () => new ListBuilder<String>())
      ..addBuilderFactory(
          const FullType(BuiltList, const [const FullType(String)]),
          () => new ListBuilder<String>())
      ..addBuilderFactory(
          const FullType(
              BuiltMap, const [const FullType(String), const FullType(num)]),
          () => new MapBuilder<String, num>())
      ..addBuilderFactory(
          const FullType(
              BuiltMap, const [const FullType(String), const FullType(num)]),
          () => new MapBuilder<String, num>())
      ..addBuilderFactory(
          const FullType(BuiltMap, const [
            const FullType(String),
            const FullType.nullable(JsonObject)
          ]),
          () => new MapBuilder<String, JsonObject?>()))
    .build();

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
