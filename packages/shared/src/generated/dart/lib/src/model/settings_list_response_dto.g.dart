// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'settings_list_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$SettingsListResponseDto extends SettingsListResponseDto {
  @override
  final BuiltList<SettingsItemDto> items;

  factory _$SettingsListResponseDto(
          [void Function(SettingsListResponseDtoBuilder)? updates]) =>
      (new SettingsListResponseDtoBuilder()..update(updates))._build();

  _$SettingsListResponseDto._({required this.items}) : super._() {
    BuiltValueNullFieldError.checkNotNull(
        items, r'SettingsListResponseDto', 'items');
  }

  @override
  SettingsListResponseDto rebuild(
          void Function(SettingsListResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  SettingsListResponseDtoBuilder toBuilder() =>
      new SettingsListResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is SettingsListResponseDto && items == other.items;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, items.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'SettingsListResponseDto')
          ..add('items', items))
        .toString();
  }
}

class SettingsListResponseDtoBuilder
    implements
        Builder<SettingsListResponseDto, SettingsListResponseDtoBuilder> {
  _$SettingsListResponseDto? _$v;

  ListBuilder<SettingsItemDto>? _items;
  ListBuilder<SettingsItemDto> get items =>
      _$this._items ??= new ListBuilder<SettingsItemDto>();
  set items(ListBuilder<SettingsItemDto>? items) => _$this._items = items;

  SettingsListResponseDtoBuilder() {
    SettingsListResponseDto._defaults(this);
  }

  SettingsListResponseDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _items = $v.items.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(SettingsListResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$SettingsListResponseDto;
  }

  @override
  void update(void Function(SettingsListResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  SettingsListResponseDto build() => _build();

  _$SettingsListResponseDto _build() {
    _$SettingsListResponseDto _$result;
    try {
      _$result = _$v ?? new _$SettingsListResponseDto._(items: items.build());
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'items';
        items.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'SettingsListResponseDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
