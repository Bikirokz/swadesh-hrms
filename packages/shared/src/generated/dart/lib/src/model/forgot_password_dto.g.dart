// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'forgot_password_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$ForgotPasswordDto extends ForgotPasswordDto {
  @override
  final String employeeCode;

  factory _$ForgotPasswordDto(
          [void Function(ForgotPasswordDtoBuilder)? updates]) =>
      (new ForgotPasswordDtoBuilder()..update(updates))._build();

  _$ForgotPasswordDto._({required this.employeeCode}) : super._() {
    BuiltValueNullFieldError.checkNotNull(
        employeeCode, r'ForgotPasswordDto', 'employeeCode');
  }

  @override
  ForgotPasswordDto rebuild(void Function(ForgotPasswordDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  ForgotPasswordDtoBuilder toBuilder() =>
      new ForgotPasswordDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is ForgotPasswordDto && employeeCode == other.employeeCode;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, employeeCode.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'ForgotPasswordDto')
          ..add('employeeCode', employeeCode))
        .toString();
  }
}

class ForgotPasswordDtoBuilder
    implements Builder<ForgotPasswordDto, ForgotPasswordDtoBuilder> {
  _$ForgotPasswordDto? _$v;

  String? _employeeCode;
  String? get employeeCode => _$this._employeeCode;
  set employeeCode(String? employeeCode) => _$this._employeeCode = employeeCode;

  ForgotPasswordDtoBuilder() {
    ForgotPasswordDto._defaults(this);
  }

  ForgotPasswordDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _employeeCode = $v.employeeCode;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(ForgotPasswordDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$ForgotPasswordDto;
  }

  @override
  void update(void Function(ForgotPasswordDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  ForgotPasswordDto build() => _build();

  _$ForgotPasswordDto _build() {
    final _$result = _$v ??
        new _$ForgotPasswordDto._(
            employeeCode: BuiltValueNullFieldError.checkNotNull(
                employeeCode, r'ForgotPasswordDto', 'employeeCode'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
