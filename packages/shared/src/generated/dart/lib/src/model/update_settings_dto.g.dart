// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_settings_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$UpdateSettingsDto extends UpdateSettingsDto {
  @override
  final JsonObject settings;

  factory _$UpdateSettingsDto(
          [void Function(UpdateSettingsDtoBuilder)? updates]) =>
      (new UpdateSettingsDtoBuilder()..update(updates))._build();

  _$UpdateSettingsDto._({required this.settings}) : super._() {
    BuiltValueNullFieldError.checkNotNull(
        settings, r'UpdateSettingsDto', 'settings');
  }

  @override
  UpdateSettingsDto rebuild(void Function(UpdateSettingsDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  UpdateSettingsDtoBuilder toBuilder() =>
      new UpdateSettingsDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is UpdateSettingsDto && settings == other.settings;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, settings.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'UpdateSettingsDto')
          ..add('settings', settings))
        .toString();
  }
}

class UpdateSettingsDtoBuilder
    implements Builder<UpdateSettingsDto, UpdateSettingsDtoBuilder> {
  _$UpdateSettingsDto? _$v;

  JsonObject? _settings;
  JsonObject? get settings => _$this._settings;
  set settings(JsonObject? settings) => _$this._settings = settings;

  UpdateSettingsDtoBuilder() {
    UpdateSettingsDto._defaults(this);
  }

  UpdateSettingsDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _settings = $v.settings;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(UpdateSettingsDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$UpdateSettingsDto;
  }

  @override
  void update(void Function(UpdateSettingsDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  UpdateSettingsDto build() => _build();

  _$UpdateSettingsDto _build() {
    final _$result = _$v ??
        new _$UpdateSettingsDto._(
            settings: BuiltValueNullFieldError.checkNotNull(
                settings, r'UpdateSettingsDto', 'settings'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
