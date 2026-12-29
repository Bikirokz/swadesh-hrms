// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'admin_reset_password_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$AdminResetPasswordDto extends AdminResetPasswordDto {
  @override
  final bool? sendCredentials;

  factory _$AdminResetPasswordDto(
          [void Function(AdminResetPasswordDtoBuilder)? updates]) =>
      (new AdminResetPasswordDtoBuilder()..update(updates))._build();

  _$AdminResetPasswordDto._({this.sendCredentials}) : super._();

  @override
  AdminResetPasswordDto rebuild(
          void Function(AdminResetPasswordDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AdminResetPasswordDtoBuilder toBuilder() =>
      new AdminResetPasswordDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AdminResetPasswordDto &&
        sendCredentials == other.sendCredentials;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, sendCredentials.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'AdminResetPasswordDto')
          ..add('sendCredentials', sendCredentials))
        .toString();
  }
}

class AdminResetPasswordDtoBuilder
    implements Builder<AdminResetPasswordDto, AdminResetPasswordDtoBuilder> {
  _$AdminResetPasswordDto? _$v;

  bool? _sendCredentials;
  bool? get sendCredentials => _$this._sendCredentials;
  set sendCredentials(bool? sendCredentials) =>
      _$this._sendCredentials = sendCredentials;

  AdminResetPasswordDtoBuilder() {
    AdminResetPasswordDto._defaults(this);
  }

  AdminResetPasswordDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _sendCredentials = $v.sendCredentials;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AdminResetPasswordDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$AdminResetPasswordDto;
  }

  @override
  void update(void Function(AdminResetPasswordDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  AdminResetPasswordDto build() => _build();

  _$AdminResetPasswordDto _build() {
    final _$result =
        _$v ?? new _$AdminResetPasswordDto._(sendCredentials: sendCredentials);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
