// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'hr_dashboard_tiles_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$HrDashboardTilesDto extends HrDashboardTilesDto {
  @override
  final num totalEmployees;
  @override
  final num activeEmployees;
  @override
  final num inactiveEmployees;
  @override
  final num todayPresent;
  @override
  final num todayAbsent;
  @override
  final String todayAbsentLabel;
  @override
  final num employeesOnLeaveToday;
  @override
  final num notWorkingToday;
  @override
  final num employedActiveToday;
  @override
  final bool isTodayProvisional;
  @override
  final num attendancePct;
  @override
  final BuiltList<HrDashboardDeptCountDto> departmentDistribution;
  @override
  final BuiltList<HrDashboardTrendPointDto> monthlyAttendanceTrend;
  @override
  final HrDashboardPendingApprovalsDto pendingApprovals;
  @override
  final HrDashboardPayrollSummaryDto? monthlyPayrollSummary;
  @override
  final HrDashboardReimbursementSummaryDto monthlyReimbursementSummary;

  factory _$HrDashboardTilesDto(
          [void Function(HrDashboardTilesDtoBuilder)? updates]) =>
      (new HrDashboardTilesDtoBuilder()..update(updates))._build();

  _$HrDashboardTilesDto._(
      {required this.totalEmployees,
      required this.activeEmployees,
      required this.inactiveEmployees,
      required this.todayPresent,
      required this.todayAbsent,
      required this.todayAbsentLabel,
      required this.employeesOnLeaveToday,
      required this.notWorkingToday,
      required this.employedActiveToday,
      required this.isTodayProvisional,
      required this.attendancePct,
      required this.departmentDistribution,
      required this.monthlyAttendanceTrend,
      required this.pendingApprovals,
      this.monthlyPayrollSummary,
      required this.monthlyReimbursementSummary})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        totalEmployees, r'HrDashboardTilesDto', 'totalEmployees');
    BuiltValueNullFieldError.checkNotNull(
        activeEmployees, r'HrDashboardTilesDto', 'activeEmployees');
    BuiltValueNullFieldError.checkNotNull(
        inactiveEmployees, r'HrDashboardTilesDto', 'inactiveEmployees');
    BuiltValueNullFieldError.checkNotNull(
        todayPresent, r'HrDashboardTilesDto', 'todayPresent');
    BuiltValueNullFieldError.checkNotNull(
        todayAbsent, r'HrDashboardTilesDto', 'todayAbsent');
    BuiltValueNullFieldError.checkNotNull(
        todayAbsentLabel, r'HrDashboardTilesDto', 'todayAbsentLabel');
    BuiltValueNullFieldError.checkNotNull(
        employeesOnLeaveToday, r'HrDashboardTilesDto', 'employeesOnLeaveToday');
    BuiltValueNullFieldError.checkNotNull(
        notWorkingToday, r'HrDashboardTilesDto', 'notWorkingToday');
    BuiltValueNullFieldError.checkNotNull(
        employedActiveToday, r'HrDashboardTilesDto', 'employedActiveToday');
    BuiltValueNullFieldError.checkNotNull(
        isTodayProvisional, r'HrDashboardTilesDto', 'isTodayProvisional');
    BuiltValueNullFieldError.checkNotNull(
        attendancePct, r'HrDashboardTilesDto', 'attendancePct');
    BuiltValueNullFieldError.checkNotNull(departmentDistribution,
        r'HrDashboardTilesDto', 'departmentDistribution');
    BuiltValueNullFieldError.checkNotNull(monthlyAttendanceTrend,
        r'HrDashboardTilesDto', 'monthlyAttendanceTrend');
    BuiltValueNullFieldError.checkNotNull(
        pendingApprovals, r'HrDashboardTilesDto', 'pendingApprovals');
    BuiltValueNullFieldError.checkNotNull(monthlyReimbursementSummary,
        r'HrDashboardTilesDto', 'monthlyReimbursementSummary');
  }

  @override
  HrDashboardTilesDto rebuild(
          void Function(HrDashboardTilesDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  HrDashboardTilesDtoBuilder toBuilder() =>
      new HrDashboardTilesDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is HrDashboardTilesDto &&
        totalEmployees == other.totalEmployees &&
        activeEmployees == other.activeEmployees &&
        inactiveEmployees == other.inactiveEmployees &&
        todayPresent == other.todayPresent &&
        todayAbsent == other.todayAbsent &&
        todayAbsentLabel == other.todayAbsentLabel &&
        employeesOnLeaveToday == other.employeesOnLeaveToday &&
        notWorkingToday == other.notWorkingToday &&
        employedActiveToday == other.employedActiveToday &&
        isTodayProvisional == other.isTodayProvisional &&
        attendancePct == other.attendancePct &&
        departmentDistribution == other.departmentDistribution &&
        monthlyAttendanceTrend == other.monthlyAttendanceTrend &&
        pendingApprovals == other.pendingApprovals &&
        monthlyPayrollSummary == other.monthlyPayrollSummary &&
        monthlyReimbursementSummary == other.monthlyReimbursementSummary;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, totalEmployees.hashCode);
    _$hash = $jc(_$hash, activeEmployees.hashCode);
    _$hash = $jc(_$hash, inactiveEmployees.hashCode);
    _$hash = $jc(_$hash, todayPresent.hashCode);
    _$hash = $jc(_$hash, todayAbsent.hashCode);
    _$hash = $jc(_$hash, todayAbsentLabel.hashCode);
    _$hash = $jc(_$hash, employeesOnLeaveToday.hashCode);
    _$hash = $jc(_$hash, notWorkingToday.hashCode);
    _$hash = $jc(_$hash, employedActiveToday.hashCode);
    _$hash = $jc(_$hash, isTodayProvisional.hashCode);
    _$hash = $jc(_$hash, attendancePct.hashCode);
    _$hash = $jc(_$hash, departmentDistribution.hashCode);
    _$hash = $jc(_$hash, monthlyAttendanceTrend.hashCode);
    _$hash = $jc(_$hash, pendingApprovals.hashCode);
    _$hash = $jc(_$hash, monthlyPayrollSummary.hashCode);
    _$hash = $jc(_$hash, monthlyReimbursementSummary.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'HrDashboardTilesDto')
          ..add('totalEmployees', totalEmployees)
          ..add('activeEmployees', activeEmployees)
          ..add('inactiveEmployees', inactiveEmployees)
          ..add('todayPresent', todayPresent)
          ..add('todayAbsent', todayAbsent)
          ..add('todayAbsentLabel', todayAbsentLabel)
          ..add('employeesOnLeaveToday', employeesOnLeaveToday)
          ..add('notWorkingToday', notWorkingToday)
          ..add('employedActiveToday', employedActiveToday)
          ..add('isTodayProvisional', isTodayProvisional)
          ..add('attendancePct', attendancePct)
          ..add('departmentDistribution', departmentDistribution)
          ..add('monthlyAttendanceTrend', monthlyAttendanceTrend)
          ..add('pendingApprovals', pendingApprovals)
          ..add('monthlyPayrollSummary', monthlyPayrollSummary)
          ..add('monthlyReimbursementSummary', monthlyReimbursementSummary))
        .toString();
  }
}

class HrDashboardTilesDtoBuilder
    implements Builder<HrDashboardTilesDto, HrDashboardTilesDtoBuilder> {
  _$HrDashboardTilesDto? _$v;

  num? _totalEmployees;
  num? get totalEmployees => _$this._totalEmployees;
  set totalEmployees(num? totalEmployees) =>
      _$this._totalEmployees = totalEmployees;

  num? _activeEmployees;
  num? get activeEmployees => _$this._activeEmployees;
  set activeEmployees(num? activeEmployees) =>
      _$this._activeEmployees = activeEmployees;

  num? _inactiveEmployees;
  num? get inactiveEmployees => _$this._inactiveEmployees;
  set inactiveEmployees(num? inactiveEmployees) =>
      _$this._inactiveEmployees = inactiveEmployees;

  num? _todayPresent;
  num? get todayPresent => _$this._todayPresent;
  set todayPresent(num? todayPresent) => _$this._todayPresent = todayPresent;

  num? _todayAbsent;
  num? get todayAbsent => _$this._todayAbsent;
  set todayAbsent(num? todayAbsent) => _$this._todayAbsent = todayAbsent;

  String? _todayAbsentLabel;
  String? get todayAbsentLabel => _$this._todayAbsentLabel;
  set todayAbsentLabel(String? todayAbsentLabel) =>
      _$this._todayAbsentLabel = todayAbsentLabel;

  num? _employeesOnLeaveToday;
  num? get employeesOnLeaveToday => _$this._employeesOnLeaveToday;
  set employeesOnLeaveToday(num? employeesOnLeaveToday) =>
      _$this._employeesOnLeaveToday = employeesOnLeaveToday;

  num? _notWorkingToday;
  num? get notWorkingToday => _$this._notWorkingToday;
  set notWorkingToday(num? notWorkingToday) =>
      _$this._notWorkingToday = notWorkingToday;

  num? _employedActiveToday;
  num? get employedActiveToday => _$this._employedActiveToday;
  set employedActiveToday(num? employedActiveToday) =>
      _$this._employedActiveToday = employedActiveToday;

  bool? _isTodayProvisional;
  bool? get isTodayProvisional => _$this._isTodayProvisional;
  set isTodayProvisional(bool? isTodayProvisional) =>
      _$this._isTodayProvisional = isTodayProvisional;

  num? _attendancePct;
  num? get attendancePct => _$this._attendancePct;
  set attendancePct(num? attendancePct) =>
      _$this._attendancePct = attendancePct;

  ListBuilder<HrDashboardDeptCountDto>? _departmentDistribution;
  ListBuilder<HrDashboardDeptCountDto> get departmentDistribution =>
      _$this._departmentDistribution ??=
          new ListBuilder<HrDashboardDeptCountDto>();
  set departmentDistribution(
          ListBuilder<HrDashboardDeptCountDto>? departmentDistribution) =>
      _$this._departmentDistribution = departmentDistribution;

  ListBuilder<HrDashboardTrendPointDto>? _monthlyAttendanceTrend;
  ListBuilder<HrDashboardTrendPointDto> get monthlyAttendanceTrend =>
      _$this._monthlyAttendanceTrend ??=
          new ListBuilder<HrDashboardTrendPointDto>();
  set monthlyAttendanceTrend(
          ListBuilder<HrDashboardTrendPointDto>? monthlyAttendanceTrend) =>
      _$this._monthlyAttendanceTrend = monthlyAttendanceTrend;

  HrDashboardPendingApprovalsDtoBuilder? _pendingApprovals;
  HrDashboardPendingApprovalsDtoBuilder get pendingApprovals =>
      _$this._pendingApprovals ??= new HrDashboardPendingApprovalsDtoBuilder();
  set pendingApprovals(
          HrDashboardPendingApprovalsDtoBuilder? pendingApprovals) =>
      _$this._pendingApprovals = pendingApprovals;

  HrDashboardPayrollSummaryDtoBuilder? _monthlyPayrollSummary;
  HrDashboardPayrollSummaryDtoBuilder get monthlyPayrollSummary =>
      _$this._monthlyPayrollSummary ??=
          new HrDashboardPayrollSummaryDtoBuilder();
  set monthlyPayrollSummary(
          HrDashboardPayrollSummaryDtoBuilder? monthlyPayrollSummary) =>
      _$this._monthlyPayrollSummary = monthlyPayrollSummary;

  HrDashboardReimbursementSummaryDtoBuilder? _monthlyReimbursementSummary;
  HrDashboardReimbursementSummaryDtoBuilder get monthlyReimbursementSummary =>
      _$this._monthlyReimbursementSummary ??=
          new HrDashboardReimbursementSummaryDtoBuilder();
  set monthlyReimbursementSummary(
          HrDashboardReimbursementSummaryDtoBuilder?
              monthlyReimbursementSummary) =>
      _$this._monthlyReimbursementSummary = monthlyReimbursementSummary;

  HrDashboardTilesDtoBuilder() {
    HrDashboardTilesDto._defaults(this);
  }

  HrDashboardTilesDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _totalEmployees = $v.totalEmployees;
      _activeEmployees = $v.activeEmployees;
      _inactiveEmployees = $v.inactiveEmployees;
      _todayPresent = $v.todayPresent;
      _todayAbsent = $v.todayAbsent;
      _todayAbsentLabel = $v.todayAbsentLabel;
      _employeesOnLeaveToday = $v.employeesOnLeaveToday;
      _notWorkingToday = $v.notWorkingToday;
      _employedActiveToday = $v.employedActiveToday;
      _isTodayProvisional = $v.isTodayProvisional;
      _attendancePct = $v.attendancePct;
      _departmentDistribution = $v.departmentDistribution.toBuilder();
      _monthlyAttendanceTrend = $v.monthlyAttendanceTrend.toBuilder();
      _pendingApprovals = $v.pendingApprovals.toBuilder();
      _monthlyPayrollSummary = $v.monthlyPayrollSummary?.toBuilder();
      _monthlyReimbursementSummary = $v.monthlyReimbursementSummary.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(HrDashboardTilesDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$HrDashboardTilesDto;
  }

  @override
  void update(void Function(HrDashboardTilesDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  HrDashboardTilesDto build() => _build();

  _$HrDashboardTilesDto _build() {
    _$HrDashboardTilesDto _$result;
    try {
      _$result = _$v ??
          new _$HrDashboardTilesDto._(
              totalEmployees: BuiltValueNullFieldError.checkNotNull(
                  totalEmployees, r'HrDashboardTilesDto', 'totalEmployees'),
              activeEmployees: BuiltValueNullFieldError.checkNotNull(
                  activeEmployees, r'HrDashboardTilesDto', 'activeEmployees'),
              inactiveEmployees: BuiltValueNullFieldError.checkNotNull(
                  inactiveEmployees, r'HrDashboardTilesDto', 'inactiveEmployees'),
              todayPresent: BuiltValueNullFieldError.checkNotNull(
                  todayPresent, r'HrDashboardTilesDto', 'todayPresent'),
              todayAbsent: BuiltValueNullFieldError.checkNotNull(
                  todayAbsent, r'HrDashboardTilesDto', 'todayAbsent'),
              todayAbsentLabel: BuiltValueNullFieldError.checkNotNull(
                  todayAbsentLabel, r'HrDashboardTilesDto', 'todayAbsentLabel'),
              employeesOnLeaveToday: BuiltValueNullFieldError.checkNotNull(
                  employeesOnLeaveToday, r'HrDashboardTilesDto', 'employeesOnLeaveToday'),
              notWorkingToday: BuiltValueNullFieldError.checkNotNull(notWorkingToday, r'HrDashboardTilesDto', 'notWorkingToday'),
              employedActiveToday: BuiltValueNullFieldError.checkNotNull(employedActiveToday, r'HrDashboardTilesDto', 'employedActiveToday'),
              isTodayProvisional: BuiltValueNullFieldError.checkNotNull(isTodayProvisional, r'HrDashboardTilesDto', 'isTodayProvisional'),
              attendancePct: BuiltValueNullFieldError.checkNotNull(attendancePct, r'HrDashboardTilesDto', 'attendancePct'),
              departmentDistribution: departmentDistribution.build(),
              monthlyAttendanceTrend: monthlyAttendanceTrend.build(),
              pendingApprovals: pendingApprovals.build(),
              monthlyPayrollSummary: _monthlyPayrollSummary?.build(),
              monthlyReimbursementSummary: monthlyReimbursementSummary.build());
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'departmentDistribution';
        departmentDistribution.build();
        _$failedField = 'monthlyAttendanceTrend';
        monthlyAttendanceTrend.build();
        _$failedField = 'pendingApprovals';
        pendingApprovals.build();
        _$failedField = 'monthlyPayrollSummary';
        _monthlyPayrollSummary?.build();
        _$failedField = 'monthlyReimbursementSummary';
        monthlyReimbursementSummary.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'HrDashboardTilesDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
