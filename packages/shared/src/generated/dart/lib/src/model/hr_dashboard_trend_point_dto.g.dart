// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'hr_dashboard_trend_point_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$HrDashboardTrendPointDto extends HrDashboardTrendPointDto {
  @override
  final String month;
  @override
  final num attendancePct;

  factory _$HrDashboardTrendPointDto(
          [void Function(HrDashboardTrendPointDtoBuilder)? updates]) =>
      (new HrDashboardTrendPointDtoBuilder()..update(updates))._build();

  _$HrDashboardTrendPointDto._(
      {required this.month, required this.attendancePct})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        month, r'HrDashboardTrendPointDto', 'month');
    BuiltValueNullFieldError.checkNotNull(
        attendancePct, r'HrDashboardTrendPointDto', 'attendancePct');
  }

  @override
  HrDashboardTrendPointDto rebuild(
          void Function(HrDashboardTrendPointDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  HrDashboardTrendPointDtoBuilder toBuilder() =>
      new HrDashboardTrendPointDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is HrDashboardTrendPointDto &&
        month == other.month &&
        attendancePct == other.attendancePct;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, month.hashCode);
    _$hash = $jc(_$hash, attendancePct.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'HrDashboardTrendPointDto')
          ..add('month', month)
          ..add('attendancePct', attendancePct))
        .toString();
  }
}

class HrDashboardTrendPointDtoBuilder
    implements
        Builder<HrDashboardTrendPointDto, HrDashboardTrendPointDtoBuilder> {
  _$HrDashboardTrendPointDto? _$v;

  String? _month;
  String? get month => _$this._month;
  set month(String? month) => _$this._month = month;

  num? _attendancePct;
  num? get attendancePct => _$this._attendancePct;
  set attendancePct(num? attendancePct) =>
      _$this._attendancePct = attendancePct;

  HrDashboardTrendPointDtoBuilder() {
    HrDashboardTrendPointDto._defaults(this);
  }

  HrDashboardTrendPointDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _month = $v.month;
      _attendancePct = $v.attendancePct;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(HrDashboardTrendPointDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$HrDashboardTrendPointDto;
  }

  @override
  void update(void Function(HrDashboardTrendPointDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  HrDashboardTrendPointDto build() => _build();

  _$HrDashboardTrendPointDto _build() {
    final _$result = _$v ??
        new _$HrDashboardTrendPointDto._(
            month: BuiltValueNullFieldError.checkNotNull(
                month, r'HrDashboardTrendPointDto', 'month'),
            attendancePct: BuiltValueNullFieldError.checkNotNull(
                attendancePct, r'HrDashboardTrendPointDto', 'attendancePct'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
