// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_location_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$UpdateLocationDto extends UpdateLocationDto {
  @override
  final String? name;
  @override
  final num? latitude;
  @override
  final num? longitude;
  @override
  final num? radiusM;
  @override
  final bool? isActive;

  factory _$UpdateLocationDto(
          [void Function(UpdateLocationDtoBuilder)? updates]) =>
      (new UpdateLocationDtoBuilder()..update(updates))._build();

  _$UpdateLocationDto._(
      {this.name, this.latitude, this.longitude, this.radiusM, this.isActive})
      : super._();

  @override
  UpdateLocationDto rebuild(void Function(UpdateLocationDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  UpdateLocationDtoBuilder toBuilder() =>
      new UpdateLocationDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is UpdateLocationDto &&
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
    return (newBuiltValueToStringHelper(r'UpdateLocationDto')
          ..add('name', name)
          ..add('latitude', latitude)
          ..add('longitude', longitude)
          ..add('radiusM', radiusM)
          ..add('isActive', isActive))
        .toString();
  }
}

class UpdateLocationDtoBuilder
    implements Builder<UpdateLocationDto, UpdateLocationDtoBuilder> {
  _$UpdateLocationDto? _$v;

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

  UpdateLocationDtoBuilder() {
    UpdateLocationDto._defaults(this);
  }

  UpdateLocationDtoBuilder get _$this {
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
  void replace(UpdateLocationDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$UpdateLocationDto;
  }

  @override
  void update(void Function(UpdateLocationDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  UpdateLocationDto build() => _build();

  _$UpdateLocationDto _build() {
    final _$result = _$v ??
        new _$UpdateLocationDto._(
            name: name,
            latitude: latitude,
            longitude: longitude,
            radiusM: radiusM,
            isActive: isActive);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
