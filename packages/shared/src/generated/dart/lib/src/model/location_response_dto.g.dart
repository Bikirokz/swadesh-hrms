// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'location_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$LocationResponseDto extends LocationResponseDto {
  @override
  final String id;
  @override
  final String name;
  @override
  final num latitude;
  @override
  final num longitude;
  @override
  final num radiusM;
  @override
  final bool isActive;
  @override
  final String createdAt;
  @override
  final String updatedAt;

  factory _$LocationResponseDto(
          [void Function(LocationResponseDtoBuilder)? updates]) =>
      (new LocationResponseDtoBuilder()..update(updates))._build();

  _$LocationResponseDto._(
      {required this.id,
      required this.name,
      required this.latitude,
      required this.longitude,
      required this.radiusM,
      required this.isActive,
      required this.createdAt,
      required this.updatedAt})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(id, r'LocationResponseDto', 'id');
    BuiltValueNullFieldError.checkNotNull(name, r'LocationResponseDto', 'name');
    BuiltValueNullFieldError.checkNotNull(
        latitude, r'LocationResponseDto', 'latitude');
    BuiltValueNullFieldError.checkNotNull(
        longitude, r'LocationResponseDto', 'longitude');
    BuiltValueNullFieldError.checkNotNull(
        radiusM, r'LocationResponseDto', 'radiusM');
    BuiltValueNullFieldError.checkNotNull(
        isActive, r'LocationResponseDto', 'isActive');
    BuiltValueNullFieldError.checkNotNull(
        createdAt, r'LocationResponseDto', 'createdAt');
    BuiltValueNullFieldError.checkNotNull(
        updatedAt, r'LocationResponseDto', 'updatedAt');
  }

  @override
  LocationResponseDto rebuild(
          void Function(LocationResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  LocationResponseDtoBuilder toBuilder() =>
      new LocationResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is LocationResponseDto &&
        id == other.id &&
        name == other.name &&
        latitude == other.latitude &&
        longitude == other.longitude &&
        radiusM == other.radiusM &&
        isActive == other.isActive &&
        createdAt == other.createdAt &&
        updatedAt == other.updatedAt;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, id.hashCode);
    _$hash = $jc(_$hash, name.hashCode);
    _$hash = $jc(_$hash, latitude.hashCode);
    _$hash = $jc(_$hash, longitude.hashCode);
    _$hash = $jc(_$hash, radiusM.hashCode);
    _$hash = $jc(_$hash, isActive.hashCode);
    _$hash = $jc(_$hash, createdAt.hashCode);
    _$hash = $jc(_$hash, updatedAt.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'LocationResponseDto')
          ..add('id', id)
          ..add('name', name)
          ..add('latitude', latitude)
          ..add('longitude', longitude)
          ..add('radiusM', radiusM)
          ..add('isActive', isActive)
          ..add('createdAt', createdAt)
          ..add('updatedAt', updatedAt))
        .toString();
  }
}

class LocationResponseDtoBuilder
    implements Builder<LocationResponseDto, LocationResponseDtoBuilder> {
  _$LocationResponseDto? _$v;

  String? _id;
  String? get id => _$this._id;
  set id(String? id) => _$this._id = id;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  num? _latitude;
  num? get latitude => _$this._latitude;
  set latitude(num? latitude) => _$this._latitude = latitude;

  num? _longitude;
  num? get longitude => _$this._longitude;
  set longitude(num? longitude) => _$this._longitude = longitude;

  num? _radiusM;
  num? get radiusM => _$this._radiusM;
  set radiusM(num? radiusM) => _$this._radiusM = radiusM;

  bool? _isActive;
  bool? get isActive => _$this._isActive;
  set isActive(bool? isActive) => _$this._isActive = isActive;

  String? _createdAt;
  String? get createdAt => _$this._createdAt;
  set createdAt(String? createdAt) => _$this._createdAt = createdAt;

  String? _updatedAt;
  String? get updatedAt => _$this._updatedAt;
  set updatedAt(String? updatedAt) => _$this._updatedAt = updatedAt;

  LocationResponseDtoBuilder() {
    LocationResponseDto._defaults(this);
  }

  LocationResponseDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _id = $v.id;
      _name = $v.name;
      _latitude = $v.latitude;
      _longitude = $v.longitude;
      _radiusM = $v.radiusM;
      _isActive = $v.isActive;
      _createdAt = $v.createdAt;
      _updatedAt = $v.updatedAt;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(LocationResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$LocationResponseDto;
  }

  @override
  void update(void Function(LocationResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  LocationResponseDto build() => _build();

  _$LocationResponseDto _build() {
    final _$result = _$v ??
        new _$LocationResponseDto._(
            id: BuiltValueNullFieldError.checkNotNull(
                id, r'LocationResponseDto', 'id'),
            name: BuiltValueNullFieldError.checkNotNull(
                name, r'LocationResponseDto', 'name'),
            latitude: BuiltValueNullFieldError.checkNotNull(
                latitude, r'LocationResponseDto', 'latitude'),
            longitude: BuiltValueNullFieldError.checkNotNull(
                longitude, r'LocationResponseDto', 'longitude'),
            radiusM: BuiltValueNullFieldError.checkNotNull(
                radiusM, r'LocationResponseDto', 'radiusM'),
            isActive: BuiltValueNullFieldError.checkNotNull(
                isActive, r'LocationResponseDto', 'isActive'),
            createdAt: BuiltValueNullFieldError.checkNotNull(
                createdAt, r'LocationResponseDto', 'createdAt'),
            updatedAt: BuiltValueNullFieldError.checkNotNull(
                updatedAt, r'LocationResponseDto', 'updatedAt'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
