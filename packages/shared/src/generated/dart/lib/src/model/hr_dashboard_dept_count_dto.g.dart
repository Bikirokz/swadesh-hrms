// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'hr_dashboard_dept_count_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$HrDashboardDeptCountDto extends HrDashboardDeptCountDto {
  @override
  final String? departmentId;
  @override
  final String departmentName;
  @override
  final num activeCount;

  factory _$HrDashboardDeptCountDto(
          [void Function(HrDashboardDeptCountDtoBuilder)? updates]) =>
      (new HrDashboardDeptCountDtoBuilder()..update(updates))._build();

  _$HrDashboardDeptCountDto._(
      {this.departmentId,
      required this.departmentName,
      required this.activeCount})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        departmentName, r'HrDashboardDeptCountDto', 'departmentName');
    BuiltValueNullFieldError.checkNotNull(
        activeCount, r'HrDashboardDeptCountDto', 'activeCount');
  }

  @override
  HrDashboardDeptCountDto rebuild(
          void Function(HrDashboardDeptCountDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  HrDashboardDeptCountDtoBuilder toBuilder() =>
      new HrDashboardDeptCountDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is HrDashboardDeptCountDto &&
        departmentId == other.departmentId &&
        departmentName == other.departmentName &&
        activeCount == other.activeCount;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, departmentId.hashCode);
    _$hash = $jc(_$hash, departmentName.hashCode);
    _$hash = $jc(_$hash, activeCount.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'HrDashboardDeptCountDto')
          ..add('departmentId', departmentId)
          ..add('departmentName', departmentName)
          ..add('activeCount', activeCount))
        .toString();
  }
}

class HrDashboardDeptCountDtoBuilder
    implements
        Builder<HrDashboardDeptCountDto, HrDashboardDeptCountDtoBuilder> {
  _$HrDashboardDeptCountDto? _$v;

  String? _departmentId;
  String? get departmentId => _$this._departmentId;
  set departmentId(String? departmentId) => _$this._departmentId = departmentId;

  String? _departmentName;
  String? get departmentName => _$this._departmentName;
  set departmentName(String? departmentName) =>
      _$this._departmentName = departmentName;

  num? _activeCount;
  num? get activeCount => _$this._activeCount;
  set activeCount(num? activeCount) => _$this._activeCount = activeCount;

  HrDashboardDeptCountDtoBuilder() {
    HrDashboardDeptCountDto._defaults(this);
  }

  HrDashboardDeptCountDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _departmentId = $v.departmentId;
      _departmentName = $v.departmentName;
      _activeCount = $v.activeCount;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(HrDashboardDeptCountDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$HrDashboardDeptCountDto;
  }

  @override
  void update(void Function(HrDashboardDeptCountDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  HrDashboardDeptCountDto build() => _build();

  _$HrDashboardDeptCountDto _build() {
    final _$result = _$v ??
        new _$HrDashboardDeptCountDto._(
            departmentId: departmentId,
            departmentName: BuiltValueNullFieldError.checkNotNull(
                departmentName, r'HrDashboardDeptCountDto', 'departmentName'),
            activeCount: BuiltValueNullFieldError.checkNotNull(
                activeCount, r'HrDashboardDeptCountDto', 'activeCount'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
