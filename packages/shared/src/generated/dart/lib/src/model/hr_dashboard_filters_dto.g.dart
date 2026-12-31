// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'hr_dashboard_filters_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$HrDashboardFiltersDto extends HrDashboardFiltersDto {
  @override
  final String from;
  @override
  final String to;
  @override
  final String? departmentId;

  factory _$HrDashboardFiltersDto(
          [void Function(HrDashboardFiltersDtoBuilder)? updates]) =>
      (new HrDashboardFiltersDtoBuilder()..update(updates))._build();

  _$HrDashboardFiltersDto._(
      {required this.from, required this.to, this.departmentId})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        from, r'HrDashboardFiltersDto', 'from');
    BuiltValueNullFieldError.checkNotNull(to, r'HrDashboardFiltersDto', 'to');
  }

  @override
  HrDashboardFiltersDto rebuild(
          void Function(HrDashboardFiltersDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  HrDashboardFiltersDtoBuilder toBuilder() =>
      new HrDashboardFiltersDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is HrDashboardFiltersDto &&
        from == other.from &&
        to == other.to &&
        departmentId == other.departmentId;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, from.hashCode);
    _$hash = $jc(_$hash, to.hashCode);
    _$hash = $jc(_$hash, departmentId.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'HrDashboardFiltersDto')
          ..add('from', from)
          ..add('to', to)
          ..add('departmentId', departmentId))
        .toString();
  }
}

class HrDashboardFiltersDtoBuilder
    implements Builder<HrDashboardFiltersDto, HrDashboardFiltersDtoBuilder> {
  _$HrDashboardFiltersDto? _$v;

  String? _from;
  String? get from => _$this._from;
  set from(String? from) => _$this._from = from;

  String? _to;
  String? get to => _$this._to;
  set to(String? to) => _$this._to = to;

  String? _departmentId;
  String? get departmentId => _$this._departmentId;
  set departmentId(String? departmentId) => _$this._departmentId = departmentId;

  HrDashboardFiltersDtoBuilder() {
    HrDashboardFiltersDto._defaults(this);
  }

  HrDashboardFiltersDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _from = $v.from;
      _to = $v.to;
      _departmentId = $v.departmentId;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(HrDashboardFiltersDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$HrDashboardFiltersDto;
  }

  @override
  void update(void Function(HrDashboardFiltersDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  HrDashboardFiltersDto build() => _build();

  _$HrDashboardFiltersDto _build() {
    final _$result = _$v ??
        new _$HrDashboardFiltersDto._(
            from: BuiltValueNullFieldError.checkNotNull(
                from, r'HrDashboardFiltersDto', 'from'),
            to: BuiltValueNullFieldError.checkNotNull(
                to, r'HrDashboardFiltersDto', 'to'),
            departmentId: departmentId);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
