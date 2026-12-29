// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_payroll_adjustment_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$UpdatePayrollAdjustmentDto extends UpdatePayrollAdjustmentDto {
  @override
  final String? paidDaysDelta;
  @override
  final num? amount;
  @override
  final String? targetRunId;
  @override
  final String reason;

  factory _$UpdatePayrollAdjustmentDto(
          [void Function(UpdatePayrollAdjustmentDtoBuilder)? updates]) =>
      (new UpdatePayrollAdjustmentDtoBuilder()..update(updates))._build();

  _$UpdatePayrollAdjustmentDto._(
      {this.paidDaysDelta, this.amount, this.targetRunId, required this.reason})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        reason, r'UpdatePayrollAdjustmentDto', 'reason');
  }

  @override
  UpdatePayrollAdjustmentDto rebuild(
          void Function(UpdatePayrollAdjustmentDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  UpdatePayrollAdjustmentDtoBuilder toBuilder() =>
      new UpdatePayrollAdjustmentDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is UpdatePayrollAdjustmentDto &&
        paidDaysDelta == other.paidDaysDelta &&
        amount == other.amount &&
        targetRunId == other.targetRunId &&
        reason == other.reason;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, paidDaysDelta.hashCode);
    _$hash = $jc(_$hash, amount.hashCode);
    _$hash = $jc(_$hash, targetRunId.hashCode);
    _$hash = $jc(_$hash, reason.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'UpdatePayrollAdjustmentDto')
          ..add('paidDaysDelta', paidDaysDelta)
          ..add('amount', amount)
          ..add('targetRunId', targetRunId)
          ..add('reason', reason))
        .toString();
  }
}

class UpdatePayrollAdjustmentDtoBuilder
    implements
        Builder<UpdatePayrollAdjustmentDto, UpdatePayrollAdjustmentDtoBuilder> {
  _$UpdatePayrollAdjustmentDto? _$v;

  String? _paidDaysDelta;
  String? get paidDaysDelta => _$this._paidDaysDelta;
  set paidDaysDelta(String? paidDaysDelta) =>
      _$this._paidDaysDelta = paidDaysDelta;

  num? _amount;
  num? get amount => _$this._amount;
  set amount(num? amount) => _$this._amount = amount;

  String? _targetRunId;
  String? get targetRunId => _$this._targetRunId;
  set targetRunId(String? targetRunId) => _$this._targetRunId = targetRunId;

  String? _reason;
  String? get reason => _$this._reason;
  set reason(String? reason) => _$this._reason = reason;

  UpdatePayrollAdjustmentDtoBuilder() {
    UpdatePayrollAdjustmentDto._defaults(this);
  }

  UpdatePayrollAdjustmentDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _paidDaysDelta = $v.paidDaysDelta;
      _amount = $v.amount;
      _targetRunId = $v.targetRunId;
      _reason = $v.reason;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(UpdatePayrollAdjustmentDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$UpdatePayrollAdjustmentDto;
  }

  @override
  void update(void Function(UpdatePayrollAdjustmentDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  UpdatePayrollAdjustmentDto build() => _build();

  _$UpdatePayrollAdjustmentDto _build() {
    final _$result = _$v ??
        new _$UpdatePayrollAdjustmentDto._(
            paidDaysDelta: paidDaysDelta,
            amount: amount,
            targetRunId: targetRunId,
            reason: BuiltValueNullFieldError.checkNotNull(
                reason, r'UpdatePayrollAdjustmentDto', 'reason'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
