// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_device_token_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$UpdateDeviceTokenDto extends UpdateDeviceTokenDto {
  @override
  final String fcmDeviceToken;

  factory _$UpdateDeviceTokenDto(
          [void Function(UpdateDeviceTokenDtoBuilder)? updates]) =>
      (new UpdateDeviceTokenDtoBuilder()..update(updates))._build();

  _$UpdateDeviceTokenDto._({required this.fcmDeviceToken}) : super._() {
    BuiltValueNullFieldError.checkNotNull(
        fcmDeviceToken, r'UpdateDeviceTokenDto', 'fcmDeviceToken');
  }

  @override
  UpdateDeviceTokenDto rebuild(
          void Function(UpdateDeviceTokenDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  UpdateDeviceTokenDtoBuilder toBuilder() =>
      new UpdateDeviceTokenDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is UpdateDeviceTokenDto &&
        fcmDeviceToken == other.fcmDeviceToken;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, fcmDeviceToken.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'UpdateDeviceTokenDto')
          ..add('fcmDeviceToken', fcmDeviceToken))
        .toString();
  }
}

class UpdateDeviceTokenDtoBuilder
    implements Builder<UpdateDeviceTokenDto, UpdateDeviceTokenDtoBuilder> {
  _$UpdateDeviceTokenDto? _$v;

  String? _fcmDeviceToken;
  String? get fcmDeviceToken => _$this._fcmDeviceToken;
  set fcmDeviceToken(String? fcmDeviceToken) =>
      _$this._fcmDeviceToken = fcmDeviceToken;

  UpdateDeviceTokenDtoBuilder() {
    UpdateDeviceTokenDto._defaults(this);
  }

  UpdateDeviceTokenDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _fcmDeviceToken = $v.fcmDeviceToken;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(UpdateDeviceTokenDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$UpdateDeviceTokenDto;
  }

  @override
  void update(void Function(UpdateDeviceTokenDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  UpdateDeviceTokenDto build() => _build();

  _$UpdateDeviceTokenDto _build() {
    final _$result = _$v ??
        new _$UpdateDeviceTokenDto._(
            fcmDeviceToken: BuiltValueNullFieldError.checkNotNull(
                fcmDeviceToken, r'UpdateDeviceTokenDto', 'fcmDeviceToken'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
