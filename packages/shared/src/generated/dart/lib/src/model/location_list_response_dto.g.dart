// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'location_list_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$LocationListResponseDto extends LocationListResponseDto {
  @override
  final BuiltList<LocationResponseDto> items;

  factory _$LocationListResponseDto(
          [void Function(LocationListResponseDtoBuilder)? updates]) =>
      (new LocationListResponseDtoBuilder()..update(updates))._build();

  _$LocationListResponseDto._({required this.items}) : super._() {
    BuiltValueNullFieldError.checkNotNull(
        items, r'LocationListResponseDto', 'items');
  }

  @override
  LocationListResponseDto rebuild(
          void Function(LocationListResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  LocationListResponseDtoBuilder toBuilder() =>
      new LocationListResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is LocationListResponseDto && items == other.items;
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
    return (newBuiltValueToStringHelper(r'LocationListResponseDto')
          ..add('items', items))
        .toString();
  }
}

class LocationListResponseDtoBuilder
    implements
        Builder<LocationListResponseDto, LocationListResponseDtoBuilder> {
  _$LocationListResponseDto? _$v;

  ListBuilder<LocationResponseDto>? _items;
  ListBuilder<LocationResponseDto> get items =>
      _$this._items ??= new ListBuilder<LocationResponseDto>();
  set items(ListBuilder<LocationResponseDto>? items) => _$this._items = items;

  LocationListResponseDtoBuilder() {
    LocationListResponseDto._defaults(this);
  }

  LocationListResponseDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _items = $v.items.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(LocationListResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$LocationListResponseDto;
  }

  @override
  void update(void Function(LocationListResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  LocationListResponseDto build() => _build();

  _$LocationListResponseDto _build() {
    _$LocationListResponseDto _$result;
    try {
      _$result = _$v ?? new _$LocationListResponseDto._(items: items.build());
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'items';
        items.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'LocationListResponseDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
