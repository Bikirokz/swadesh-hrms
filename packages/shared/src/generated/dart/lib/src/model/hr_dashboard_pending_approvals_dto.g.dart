// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'hr_dashboard_pending_approvals_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$HrDashboardPendingApprovalsDto extends HrDashboardPendingApprovalsDto {
  @override
  final num total;
  @override
  final BuiltMap<String, num> byEntityType;
  @override
  final BuiltMap<String, num> byAgeingBand;

  factory _$HrDashboardPendingApprovalsDto(
          [void Function(HrDashboardPendingApprovalsDtoBuilder)? updates]) =>
      (new HrDashboardPendingApprovalsDtoBuilder()..update(updates))._build();

  _$HrDashboardPendingApprovalsDto._(
      {required this.total,
      required this.byEntityType,
      required this.byAgeingBand})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        total, r'HrDashboardPendingApprovalsDto', 'total');
    BuiltValueNullFieldError.checkNotNull(
        byEntityType, r'HrDashboardPendingApprovalsDto', 'byEntityType');
    BuiltValueNullFieldError.checkNotNull(
        byAgeingBand, r'HrDashboardPendingApprovalsDto', 'byAgeingBand');
  }

  @override
  HrDashboardPendingApprovalsDto rebuild(
          void Function(HrDashboardPendingApprovalsDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  HrDashboardPendingApprovalsDtoBuilder toBuilder() =>
      new HrDashboardPendingApprovalsDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is HrDashboardPendingApprovalsDto &&
        total == other.total &&
        byEntityType == other.byEntityType &&
        byAgeingBand == other.byAgeingBand;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, total.hashCode);
    _$hash = $jc(_$hash, byEntityType.hashCode);
    _$hash = $jc(_$hash, byAgeingBand.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'HrDashboardPendingApprovalsDto')
          ..add('total', total)
          ..add('byEntityType', byEntityType)
          ..add('byAgeingBand', byAgeingBand))
        .toString();
  }
}

class HrDashboardPendingApprovalsDtoBuilder
    implements
        Builder<HrDashboardPendingApprovalsDto,
            HrDashboardPendingApprovalsDtoBuilder> {
  _$HrDashboardPendingApprovalsDto? _$v;

  num? _total;
  num? get total => _$this._total;
  set total(num? total) => _$this._total = total;

  MapBuilder<String, num>? _byEntityType;
  MapBuilder<String, num> get byEntityType =>
      _$this._byEntityType ??= new MapBuilder<String, num>();
  set byEntityType(MapBuilder<String, num>? byEntityType) =>
      _$this._byEntityType = byEntityType;

  MapBuilder<String, num>? _byAgeingBand;
  MapBuilder<String, num> get byAgeingBand =>
      _$this._byAgeingBand ??= new MapBuilder<String, num>();
  set byAgeingBand(MapBuilder<String, num>? byAgeingBand) =>
      _$this._byAgeingBand = byAgeingBand;

  HrDashboardPendingApprovalsDtoBuilder() {
    HrDashboardPendingApprovalsDto._defaults(this);
  }

  HrDashboardPendingApprovalsDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _total = $v.total;
      _byEntityType = $v.byEntityType.toBuilder();
      _byAgeingBand = $v.byAgeingBand.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(HrDashboardPendingApprovalsDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$HrDashboardPendingApprovalsDto;
  }

  @override
  void update(void Function(HrDashboardPendingApprovalsDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  HrDashboardPendingApprovalsDto build() => _build();

  _$HrDashboardPendingApprovalsDto _build() {
    _$HrDashboardPendingApprovalsDto _$result;
    try {
      _$result = _$v ??
          new _$HrDashboardPendingApprovalsDto._(
              total: BuiltValueNullFieldError.checkNotNull(
                  total, r'HrDashboardPendingApprovalsDto', 'total'),
              byEntityType: byEntityType.build(),
              byAgeingBand: byAgeingBand.build());
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'byEntityType';
        byEntityType.build();
        _$failedField = 'byAgeingBand';
        byAgeingBand.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'HrDashboardPendingApprovalsDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
