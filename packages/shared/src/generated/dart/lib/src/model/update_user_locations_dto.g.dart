// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_user_locations_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$UpdateUserLocationsDto extends UpdateUserLocationsDto {
  @override
  final BuiltList<String> locationIds;

  factory _$UpdateUserLocationsDto(
          [void Function(UpdateUserLocationsDtoBuilder)? updates]) =>
      (new UpdateUserLocationsDtoBuilder()..update(updates))._build();

  _$UpdateUserLocationsDto._({required this.locationIds}) : super._() {
    BuiltValueNullFieldError.checkNotNull(
        locationIds, r'UpdateUserLocationsDto', 'locationIds');
  }

  @override
  UpdateUserLocationsDto rebuild(
          void Function(UpdateUserLocationsDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  UpdateUserLocationsDtoBuilder toBuilder() =>
      new UpdateUserLocationsDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is UpdateUserLocationsDto && locationIds == other.locationIds;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, locationIds.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'UpdateUserLocationsDto')
          ..add('locationIds', locationIds))
        .toString();
  }
}

class UpdateUserLocationsDtoBuilder
    implements Builder<UpdateUserLocationsDto, UpdateUserLocationsDtoBuilder> {
  _$UpdateUserLocationsDto? _$v;

  ListBuilder<String>? _locationIds;
  ListBuilder<String> get locationIds =>
      _$this._locationIds ??= new ListBuilder<String>();
  set locationIds(ListBuilder<String>? locationIds) =>
      _$this._locationIds = locationIds;

  UpdateUserLocationsDtoBuilder() {
    UpdateUserLocationsDto._defaults(this);
  }

  UpdateUserLocationsDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _locationIds = $v.locationIds.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(UpdateUserLocationsDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$UpdateUserLocationsDto;
  }

  @override
  void update(void Function(UpdateUserLocationsDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  UpdateUserLocationsDto build() => _build();

  _$UpdateUserLocationsDto _build() {
    _$UpdateUserLocationsDto _$result;
    try {
      _$result = _$v ??
          new _$UpdateUserLocationsDto._(locationIds: locationIds.build());
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'locationIds';
        locationIds.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'UpdateUserLocationsDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
