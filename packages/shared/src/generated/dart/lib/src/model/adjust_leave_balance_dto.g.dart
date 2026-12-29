// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'adjust_leave_balance_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$AdjustLeaveBalanceDto extends AdjustLeaveBalanceDto {
  @override
  final String userId;
  @override
  final String leaveTypeId;
  @override
  final num year;
  @override
  final num delta;
  @override
  final String reason;

  factory _$AdjustLeaveBalanceDto(
          [void Function(AdjustLeaveBalanceDtoBuilder)? updates]) =>
      (new AdjustLeaveBalanceDtoBuilder()..update(updates))._build();

  _$AdjustLeaveBalanceDto._(
      {required this.userId,
      required this.leaveTypeId,
      required this.year,
      required this.delta,
      required this.reason})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        userId, r'AdjustLeaveBalanceDto', 'userId');
    BuiltValueNullFieldError.checkNotNull(
        leaveTypeId, r'AdjustLeaveBalanceDto', 'leaveTypeId');
    BuiltValueNullFieldError.checkNotNull(
        year, r'AdjustLeaveBalanceDto', 'year');
    BuiltValueNullFieldError.checkNotNull(
        delta, r'AdjustLeaveBalanceDto', 'delta');
    BuiltValueNullFieldError.checkNotNull(
        reason, r'AdjustLeaveBalanceDto', 'reason');
  }

  @override
  AdjustLeaveBalanceDto rebuild(
          void Function(AdjustLeaveBalanceDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AdjustLeaveBalanceDtoBuilder toBuilder() =>
      new AdjustLeaveBalanceDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AdjustLeaveBalanceDto &&
        userId == other.userId &&
        leaveTypeId == other.leaveTypeId &&
        year == other.year &&
        delta == other.delta &&
        reason == other.reason;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, userId.hashCode);
    _$hash = $jc(_$hash, leaveTypeId.hashCode);
    _$hash = $jc(_$hash, year.hashCode);
    _$hash = $jc(_$hash, delta.hashCode);
    _$hash = $jc(_$hash, reason.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'AdjustLeaveBalanceDto')
          ..add('userId', userId)
          ..add('leaveTypeId', leaveTypeId)
          ..add('year', year)
          ..add('delta', delta)
          ..add('reason', reason))
        .toString();
  }
}

class AdjustLeaveBalanceDtoBuilder
    implements Builder<AdjustLeaveBalanceDto, AdjustLeaveBalanceDtoBuilder> {
  _$AdjustLeaveBalanceDto? _$v;

  String? _userId;
  String? get userId => _$this._userId;
  set userId(String? userId) => _$this._userId = userId;

  String? _leaveTypeId;
  String? get leaveTypeId => _$this._leaveTypeId;
  set leaveTypeId(String? leaveTypeId) => _$this._leaveTypeId = leaveTypeId;

  num? _year;
  num? get year => _$this._year;
  set year(num? year) => _$this._year = year;

  num? _delta;
  num? get delta => _$this._delta;
  set delta(num? delta) => _$this._delta = delta;

  String? _reason;
  String? get reason => _$this._reason;
  set reason(String? reason) => _$this._reason = reason;

  AdjustLeaveBalanceDtoBuilder() {
    AdjustLeaveBalanceDto._defaults(this);
  }

  AdjustLeaveBalanceDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _userId = $v.userId;
      _leaveTypeId = $v.leaveTypeId;
      _year = $v.year;
      _delta = $v.delta;
      _reason = $v.reason;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AdjustLeaveBalanceDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$AdjustLeaveBalanceDto;
  }

  @override
  void update(void Function(AdjustLeaveBalanceDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  AdjustLeaveBalanceDto build() => _build();

  _$AdjustLeaveBalanceDto _build() {
    final _$result = _$v ??
        new _$AdjustLeaveBalanceDto._(
            userId: BuiltValueNullFieldError.checkNotNull(
                userId, r'AdjustLeaveBalanceDto', 'userId'),
            leaveTypeId: BuiltValueNullFieldError.checkNotNull(
                leaveTypeId, r'AdjustLeaveBalanceDto', 'leaveTypeId'),
            year: BuiltValueNullFieldError.checkNotNull(
                year, r'AdjustLeaveBalanceDto', 'year'),
            delta: BuiltValueNullFieldError.checkNotNull(
                delta, r'AdjustLeaveBalanceDto', 'delta'),
            reason: BuiltValueNullFieldError.checkNotNull(
                reason, r'AdjustLeaveBalanceDto', 'reason'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
