// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'settings_item_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$SettingsItemDto extends SettingsItemDto {
  @override
  final String key;
  @override
  final JsonObject? value;
  @override
  final String updatedAt;

  factory _$SettingsItemDto([void Function(SettingsItemDtoBuilder)? updates]) =>
      (new SettingsItemDtoBuilder()..update(updates))._build();

  _$SettingsItemDto._({required this.key, this.value, required this.updatedAt})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(key, r'SettingsItemDto', 'key');
    BuiltValueNullFieldError.checkNotNull(
        updatedAt, r'SettingsItemDto', 'updatedAt');
  }

  @override
  SettingsItemDto rebuild(void Function(SettingsItemDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  SettingsItemDtoBuilder toBuilder() =>
      new SettingsItemDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is SettingsItemDto &&
        key == other.key &&
        value == other.value &&
        updatedAt == other.updatedAt;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, key.hashCode);
    _$hash = $jc(_$hash, value.hashCode);
    _$hash = $jc(_$hash, updatedAt.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'SettingsItemDto')
          ..add('key', key)
          ..add('value', value)
          ..add('updatedAt', updatedAt))
        .toString();
  }
}

class SettingsItemDtoBuilder
    implements Builder<SettingsItemDto, SettingsItemDtoBuilder> {
  _$SettingsItemDto? _$v;

  String? _key;
  String? get key => _$this._key;
  set key(String? key) => _$this._key = key;

  JsonObject? _value;
  JsonObject? get value => _$this._value;
  set value(JsonObject? value) => _$this._value = value;

  String? _updatedAt;
  String? get updatedAt => _$this._updatedAt;
  set updatedAt(String? updatedAt) => _$this._updatedAt = updatedAt;

  SettingsItemDtoBuilder() {
    SettingsItemDto._defaults(this);
  }

  SettingsItemDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _key = $v.key;
      _value = $v.value;
      _updatedAt = $v.updatedAt;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(SettingsItemDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$SettingsItemDto;
  }

  @override
  void update(void Function(SettingsItemDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  SettingsItemDto build() => _build();

  _$SettingsItemDto _build() {
    final _$result = _$v ??
        new _$SettingsItemDto._(
            key: BuiltValueNullFieldError.checkNotNull(
                key, r'SettingsItemDto', 'key'),
            value: value,
            updatedAt: BuiltValueNullFieldError.checkNotNull(
                updatedAt, r'SettingsItemDto', 'updatedAt'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
