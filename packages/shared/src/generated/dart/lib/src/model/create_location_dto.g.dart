// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_location_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CreateLocationDto extends CreateLocationDto {
  @override
  final String name;
  @override
  final num latitude;
  @override
  final num longitude;
  @override
  final num? radiusM;
  @override
  final bool? isActive;

  factory _$CreateLocationDto(
          [void Function(CreateLocationDtoBuilder)? updates]) =>
      (new CreateLocationDtoBuilder()..update(updates))._build();

  _$CreateLocationDto._(
      {required this.name,
      required this.latitude,
      required this.longitude,
      this.radiusM,
      this.isActive})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(name, r'CreateLocationDto', 'name');
    BuiltValueNullFieldError.checkNotNull(
        latitude, r'CreateLocationDto', 'latitude');
    BuiltValueNullFieldError.checkNotNull(
        longitude, r'CreateLocationDto', 'longitude');
  }

  @override
  CreateLocationDto rebuild(void Function(CreateLocationDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CreateLocationDtoBuilder toBuilder() =>
      new CreateLocationDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CreateLocationDto &&
        name == other.name &&
        latitude == other.latitude &&
        longitude == other.longitude &&
        radiusM == other.radiusM &&
        isActive == other.isActive;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, name.hashCode);
    _$hash = $jc(_$hash, latitude.hashCode);
    _$hash = $jc(_$hash, longitude.hashCode);
    _$hash = $jc(_$hash, radiusM.hashCode);
    _$hash = $jc(_$hash, isActive.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CreateLocationDto')
          ..add('name', name)
          ..add('latitude', latitude)
          ..add('longitude', longitude)
          ..add('radiusM', radiusM)
          ..add('isActive', isActive))
        .toString();
  }
}

class CreateLocationDtoBuilder
    implements Builder<CreateLocationDto, CreateLocationDtoBuilder> {
  _$CreateLocationDto? _$v;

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

  CreateLocationDtoBuilder() {
    CreateLocationDto._defaults(this);
  }

  CreateLocationDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _name = $v.name;
      _latitude = $v.latitude;
      _longitude = $v.longitude;
      _radiusM = $v.radiusM;
      _isActive = $v.isActive;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CreateLocationDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$CreateLocationDto;
  }

  @override
  void update(void Function(CreateLocationDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CreateLocationDto build() => _build();

  _$CreateLocationDto _build() {
    final _$result = _$v ??
        new _$CreateLocationDto._(
            name: BuiltValueNullFieldError.checkNotNull(
                name, r'CreateLocationDto', 'name'),
            latitude: BuiltValueNullFieldError.checkNotNull(
                latitude, r'CreateLocationDto', 'latitude'),
            longitude: BuiltValueNullFieldError.checkNotNull(
                longitude, r'CreateLocationDto', 'longitude'),
            radiusM: radiusM,
            isActive: isActive);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
