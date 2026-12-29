// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'verify_otp_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VerifyOtpDto extends VerifyOtpDto {
  @override
  final String employeeCode;
  @override
  final String otp;

  factory _$VerifyOtpDto([void Function(VerifyOtpDtoBuilder)? updates]) =>
      (new VerifyOtpDtoBuilder()..update(updates))._build();

  _$VerifyOtpDto._({required this.employeeCode, required this.otp})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        employeeCode, r'VerifyOtpDto', 'employeeCode');
    BuiltValueNullFieldError.checkNotNull(otp, r'VerifyOtpDto', 'otp');
  }

  @override
  VerifyOtpDto rebuild(void Function(VerifyOtpDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VerifyOtpDtoBuilder toBuilder() => new VerifyOtpDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VerifyOtpDto &&
        employeeCode == other.employeeCode &&
        otp == other.otp;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, employeeCode.hashCode);
    _$hash = $jc(_$hash, otp.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VerifyOtpDto')
          ..add('employeeCode', employeeCode)
          ..add('otp', otp))
        .toString();
  }
}

class VerifyOtpDtoBuilder
    implements Builder<VerifyOtpDto, VerifyOtpDtoBuilder> {
  _$VerifyOtpDto? _$v;

  String? _employeeCode;
  String? get employeeCode => _$this._employeeCode;
  set employeeCode(String? employeeCode) => _$this._employeeCode = employeeCode;

  String? _otp;
  String? get otp => _$this._otp;
  set otp(String? otp) => _$this._otp = otp;

  VerifyOtpDtoBuilder() {
    VerifyOtpDto._defaults(this);
  }

  VerifyOtpDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _employeeCode = $v.employeeCode;
      _otp = $v.otp;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VerifyOtpDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$VerifyOtpDto;
  }

  @override
  void update(void Function(VerifyOtpDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VerifyOtpDto build() => _build();

  _$VerifyOtpDto _build() {
    final _$result = _$v ??
        new _$VerifyOtpDto._(
            employeeCode: BuiltValueNullFieldError.checkNotNull(
                employeeCode, r'VerifyOtpDto', 'employeeCode'),
            otp: BuiltValueNullFieldError.checkNotNull(
                otp, r'VerifyOtpDto', 'otp'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
