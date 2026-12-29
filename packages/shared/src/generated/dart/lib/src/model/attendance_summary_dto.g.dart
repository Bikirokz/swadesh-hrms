// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'attendance_summary_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$AttendanceSummaryDto extends AttendanceSummaryDto {
  @override
  final String month;
  @override
  final String asOf;
  @override
  final num present;
  @override
  final num halfDay;
  @override
  final num absent;
  @override
  final num leave;
  @override
  final num weekoff;
  @override
  final num holiday;
  @override
  final num missedCheckOut;
  @override
  final num workedOnNonWorkingDay;
  @override
  final num totalWorkedMinutes;
  @override
  final num totalWorkedHours;
  @override
  final num attendancePct;

  factory _$AttendanceSummaryDto(
          [void Function(AttendanceSummaryDtoBuilder)? updates]) =>
      (new AttendanceSummaryDtoBuilder()..update(updates))._build();

  _$AttendanceSummaryDto._(
      {required this.month,
      required this.asOf,
      required this.present,
      required this.halfDay,
      required this.absent,
      required this.leave,
      required this.weekoff,
      required this.holiday,
      required this.missedCheckOut,
      required this.workedOnNonWorkingDay,
      required this.totalWorkedMinutes,
      required this.totalWorkedHours,
      required this.attendancePct})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        month, r'AttendanceSummaryDto', 'month');
    BuiltValueNullFieldError.checkNotNull(
        asOf, r'AttendanceSummaryDto', 'asOf');
    BuiltValueNullFieldError.checkNotNull(
        present, r'AttendanceSummaryDto', 'present');
    BuiltValueNullFieldError.checkNotNull(
        halfDay, r'AttendanceSummaryDto', 'halfDay');
    BuiltValueNullFieldError.checkNotNull(
        absent, r'AttendanceSummaryDto', 'absent');
    BuiltValueNullFieldError.checkNotNull(
        leave, r'AttendanceSummaryDto', 'leave');
    BuiltValueNullFieldError.checkNotNull(
        weekoff, r'AttendanceSummaryDto', 'weekoff');
    BuiltValueNullFieldError.checkNotNull(
        holiday, r'AttendanceSummaryDto', 'holiday');
    BuiltValueNullFieldError.checkNotNull(
        missedCheckOut, r'AttendanceSummaryDto', 'missedCheckOut');
    BuiltValueNullFieldError.checkNotNull(workedOnNonWorkingDay,
        r'AttendanceSummaryDto', 'workedOnNonWorkingDay');
    BuiltValueNullFieldError.checkNotNull(
        totalWorkedMinutes, r'AttendanceSummaryDto', 'totalWorkedMinutes');
    BuiltValueNullFieldError.checkNotNull(
        totalWorkedHours, r'AttendanceSummaryDto', 'totalWorkedHours');
    BuiltValueNullFieldError.checkNotNull(
        attendancePct, r'AttendanceSummaryDto', 'attendancePct');
  }

  @override
  AttendanceSummaryDto rebuild(
          void Function(AttendanceSummaryDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AttendanceSummaryDtoBuilder toBuilder() =>
      new AttendanceSummaryDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AttendanceSummaryDto &&
        month == other.month &&
        asOf == other.asOf &&
        present == other.present &&
        halfDay == other.halfDay &&
        absent == other.absent &&
        leave == other.leave &&
        weekoff == other.weekoff &&
        holiday == other.holiday &&
        missedCheckOut == other.missedCheckOut &&
        workedOnNonWorkingDay == other.workedOnNonWorkingDay &&
        totalWorkedMinutes == other.totalWorkedMinutes &&
        totalWorkedHours == other.totalWorkedHours &&
        attendancePct == other.attendancePct;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, month.hashCode);
    _$hash = $jc(_$hash, asOf.hashCode);
    _$hash = $jc(_$hash, present.hashCode);
    _$hash = $jc(_$hash, halfDay.hashCode);
    _$hash = $jc(_$hash, absent.hashCode);
    _$hash = $jc(_$hash, leave.hashCode);
    _$hash = $jc(_$hash, weekoff.hashCode);
    _$hash = $jc(_$hash, holiday.hashCode);
    _$hash = $jc(_$hash, missedCheckOut.hashCode);
    _$hash = $jc(_$hash, workedOnNonWorkingDay.hashCode);
    _$hash = $jc(_$hash, totalWorkedMinutes.hashCode);
    _$hash = $jc(_$hash, totalWorkedHours.hashCode);
    _$hash = $jc(_$hash, attendancePct.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'AttendanceSummaryDto')
          ..add('month', month)
          ..add('asOf', asOf)
          ..add('present', present)
          ..add('halfDay', halfDay)
          ..add('absent', absent)
          ..add('leave', leave)
          ..add('weekoff', weekoff)
          ..add('holiday', holiday)
          ..add('missedCheckOut', missedCheckOut)
          ..add('workedOnNonWorkingDay', workedOnNonWorkingDay)
          ..add('totalWorkedMinutes', totalWorkedMinutes)
          ..add('totalWorkedHours', totalWorkedHours)
          ..add('attendancePct', attendancePct))
        .toString();
  }
}

class AttendanceSummaryDtoBuilder
    implements Builder<AttendanceSummaryDto, AttendanceSummaryDtoBuilder> {
  _$AttendanceSummaryDto? _$v;

  String? _month;
  String? get month => _$this._month;
  set month(String? month) => _$this._month = month;

  String? _asOf;
  String? get asOf => _$this._asOf;
  set asOf(String? asOf) => _$this._asOf = asOf;

  num? _present;
  num? get present => _$this._present;
  set present(num? present) => _$this._present = present;

  num? _halfDay;
  num? get halfDay => _$this._halfDay;
  set halfDay(num? halfDay) => _$this._halfDay = halfDay;

  num? _absent;
  num? get absent => _$this._absent;
  set absent(num? absent) => _$this._absent = absent;

  num? _leave;
  num? get leave => _$this._leave;
  set leave(num? leave) => _$this._leave = leave;

  num? _weekoff;
  num? get weekoff => _$this._weekoff;
  set weekoff(num? weekoff) => _$this._weekoff = weekoff;

  num? _holiday;
  num? get holiday => _$this._holiday;
  set holiday(num? holiday) => _$this._holiday = holiday;

  num? _missedCheckOut;
  num? get missedCheckOut => _$this._missedCheckOut;
  set missedCheckOut(num? missedCheckOut) =>
      _$this._missedCheckOut = missedCheckOut;

  num? _workedOnNonWorkingDay;
  num? get workedOnNonWorkingDay => _$this._workedOnNonWorkingDay;
  set workedOnNonWorkingDay(num? workedOnNonWorkingDay) =>
      _$this._workedOnNonWorkingDay = workedOnNonWorkingDay;

  num? _totalWorkedMinutes;
  num? get totalWorkedMinutes => _$this._totalWorkedMinutes;
  set totalWorkedMinutes(num? totalWorkedMinutes) =>
      _$this._totalWorkedMinutes = totalWorkedMinutes;

  num? _totalWorkedHours;
  num? get totalWorkedHours => _$this._totalWorkedHours;
  set totalWorkedHours(num? totalWorkedHours) =>
      _$this._totalWorkedHours = totalWorkedHours;

  num? _attendancePct;
  num? get attendancePct => _$this._attendancePct;
  set attendancePct(num? attendancePct) =>
      _$this._attendancePct = attendancePct;

  AttendanceSummaryDtoBuilder() {
    AttendanceSummaryDto._defaults(this);
  }

  AttendanceSummaryDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _month = $v.month;
      _asOf = $v.asOf;
      _present = $v.present;
      _halfDay = $v.halfDay;
      _absent = $v.absent;
      _leave = $v.leave;
      _weekoff = $v.weekoff;
      _holiday = $v.holiday;
      _missedCheckOut = $v.missedCheckOut;
      _workedOnNonWorkingDay = $v.workedOnNonWorkingDay;
      _totalWorkedMinutes = $v.totalWorkedMinutes;
      _totalWorkedHours = $v.totalWorkedHours;
      _attendancePct = $v.attendancePct;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AttendanceSummaryDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$AttendanceSummaryDto;
  }

  @override
  void update(void Function(AttendanceSummaryDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  AttendanceSummaryDto build() => _build();

  _$AttendanceSummaryDto _build() {
    final _$result = _$v ??
        new _$AttendanceSummaryDto._(
            month: BuiltValueNullFieldError.checkNotNull(
                month, r'AttendanceSummaryDto', 'month'),
            asOf: BuiltValueNullFieldError.checkNotNull(
                asOf, r'AttendanceSummaryDto', 'asOf'),
            present: BuiltValueNullFieldError.checkNotNull(
                present, r'AttendanceSummaryDto', 'present'),
            halfDay: BuiltValueNullFieldError.checkNotNull(
                halfDay, r'AttendanceSummaryDto', 'halfDay'),
            absent: BuiltValueNullFieldError.checkNotNull(
                absent, r'AttendanceSummaryDto', 'absent'),
            leave: BuiltValueNullFieldError.checkNotNull(
                leave, r'AttendanceSummaryDto', 'leave'),
            weekoff: BuiltValueNullFieldError.checkNotNull(
                weekoff, r'AttendanceSummaryDto', 'weekoff'),
            holiday: BuiltValueNullFieldError.checkNotNull(
                holiday, r'AttendanceSummaryDto', 'holiday'),
            missedCheckOut:
                BuiltValueNullFieldError.checkNotNull(missedCheckOut, r'AttendanceSummaryDto', 'missedCheckOut'),
            workedOnNonWorkingDay: BuiltValueNullFieldError.checkNotNull(workedOnNonWorkingDay, r'AttendanceSummaryDto', 'workedOnNonWorkingDay'),
            totalWorkedMinutes: BuiltValueNullFieldError.checkNotNull(totalWorkedMinutes, r'AttendanceSummaryDto', 'totalWorkedMinutes'),
            totalWorkedHours: BuiltValueNullFieldError.checkNotNull(totalWorkedHours, r'AttendanceSummaryDto', 'totalWorkedHours'),
            attendancePct: BuiltValueNullFieldError.checkNotNull(attendancePct, r'AttendanceSummaryDto', 'attendancePct'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
