// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'lock_payroll_run_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$LockPayrollRunDto extends LockPayrollRunDto {
  @override
  final String? lockOverrideReason;

  factory _$LockPayrollRunDto(
          [void Function(LockPayrollRunDtoBuilder)? updates]) =>
      (new LockPayrollRunDtoBuilder()..update(updates))._build();

  _$LockPayrollRunDto._({this.lockOverrideReason}) : super._();

  @override
  LockPayrollRunDto rebuild(void Function(LockPayrollRunDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  LockPayrollRunDtoBuilder toBuilder() =>
      new LockPayrollRunDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is LockPayrollRunDto &&
        lockOverrideReason == other.lockOverrideReason;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, lockOverrideReason.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'LockPayrollRunDto')
          ..add('lockOverrideReason', lockOverrideReason))
        .toString();
  }
}

class LockPayrollRunDtoBuilder
    implements Builder<LockPayrollRunDto, LockPayrollRunDtoBuilder> {
  _$LockPayrollRunDto? _$v;

  String? _lockOverrideReason;
  String? get lockOverrideReason => _$this._lockOverrideReason;
  set lockOverrideReason(String? lockOverrideReason) =>
      _$this._lockOverrideReason = lockOverrideReason;

  LockPayrollRunDtoBuilder() {
    LockPayrollRunDto._defaults(this);
  }

  LockPayrollRunDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _lockOverrideReason = $v.lockOverrideReason;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(LockPayrollRunDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$LockPayrollRunDto;
  }

  @override
  void update(void Function(LockPayrollRunDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  LockPayrollRunDto build() => _build();

  _$LockPayrollRunDto _build() {
    final _$result = _$v ??
        new _$LockPayrollRunDto._(lockOverrideReason: lockOverrideReason);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
