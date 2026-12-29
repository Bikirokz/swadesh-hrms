// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'verify_otp_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$VerifyOtpResponseDto extends VerifyOtpResponseDto {
  @override
  final String resetToken;

  factory _$VerifyOtpResponseDto(
          [void Function(VerifyOtpResponseDtoBuilder)? updates]) =>
      (new VerifyOtpResponseDtoBuilder()..update(updates))._build();

  _$VerifyOtpResponseDto._({required this.resetToken}) : super._() {
    BuiltValueNullFieldError.checkNotNull(
        resetToken, r'VerifyOtpResponseDto', 'resetToken');
  }

  @override
  VerifyOtpResponseDto rebuild(
          void Function(VerifyOtpResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  VerifyOtpResponseDtoBuilder toBuilder() =>
      new VerifyOtpResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is VerifyOtpResponseDto && resetToken == other.resetToken;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, resetToken.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'VerifyOtpResponseDto')
          ..add('resetToken', resetToken))
        .toString();
  }
}

class VerifyOtpResponseDtoBuilder
    implements Builder<VerifyOtpResponseDto, VerifyOtpResponseDtoBuilder> {
  _$VerifyOtpResponseDto? _$v;

  String? _resetToken;
  String? get resetToken => _$this._resetToken;
  set resetToken(String? resetToken) => _$this._resetToken = resetToken;

  VerifyOtpResponseDtoBuilder() {
    VerifyOtpResponseDto._defaults(this);
  }

  VerifyOtpResponseDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _resetToken = $v.resetToken;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(VerifyOtpResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$VerifyOtpResponseDto;
  }

  @override
  void update(void Function(VerifyOtpResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  VerifyOtpResponseDto build() => _build();

  _$VerifyOtpResponseDto _build() {
    final _$result = _$v ??
        new _$VerifyOtpResponseDto._(
            resetToken: BuiltValueNullFieldError.checkNotNull(
                resetToken, r'VerifyOtpResponseDto', 'resetToken'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
