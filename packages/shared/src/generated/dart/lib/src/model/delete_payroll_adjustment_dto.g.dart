// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'delete_payroll_adjustment_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$DeletePayrollAdjustmentDto extends DeletePayrollAdjustmentDto {
  @override
  final String reason;

  factory _$DeletePayrollAdjustmentDto(
          [void Function(DeletePayrollAdjustmentDtoBuilder)? updates]) =>
      (new DeletePayrollAdjustmentDtoBuilder()..update(updates))._build();

  _$DeletePayrollAdjustmentDto._({required this.reason}) : super._() {
    BuiltValueNullFieldError.checkNotNull(
        reason, r'DeletePayrollAdjustmentDto', 'reason');
  }

  @override
  DeletePayrollAdjustmentDto rebuild(
          void Function(DeletePayrollAdjustmentDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  DeletePayrollAdjustmentDtoBuilder toBuilder() =>
      new DeletePayrollAdjustmentDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is DeletePayrollAdjustmentDto && reason == other.reason;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, reason.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'DeletePayrollAdjustmentDto')
          ..add('reason', reason))
        .toString();
  }
}

class DeletePayrollAdjustmentDtoBuilder
    implements
        Builder<DeletePayrollAdjustmentDto, DeletePayrollAdjustmentDtoBuilder> {
  _$DeletePayrollAdjustmentDto? _$v;

  String? _reason;
  String? get reason => _$this._reason;
  set reason(String? reason) => _$this._reason = reason;

  DeletePayrollAdjustmentDtoBuilder() {
    DeletePayrollAdjustmentDto._defaults(this);
  }

  DeletePayrollAdjustmentDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _reason = $v.reason;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(DeletePayrollAdjustmentDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$DeletePayrollAdjustmentDto;
  }

  @override
  void update(void Function(DeletePayrollAdjustmentDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  DeletePayrollAdjustmentDto build() => _build();

  _$DeletePayrollAdjustmentDto _build() {
    final _$result = _$v ??
        new _$DeletePayrollAdjustmentDto._(
            reason: BuiltValueNullFieldError.checkNotNull(
                reason, r'DeletePayrollAdjustmentDto', 'reason'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
