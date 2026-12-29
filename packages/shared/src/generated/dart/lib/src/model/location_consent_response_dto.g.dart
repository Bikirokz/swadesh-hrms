// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'location_consent_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$LocationConsentResponseDto extends LocationConsentResponseDto {
  @override
  final String locationConsentAt;

  factory _$LocationConsentResponseDto(
          [void Function(LocationConsentResponseDtoBuilder)? updates]) =>
      (new LocationConsentResponseDtoBuilder()..update(updates))._build();

  _$LocationConsentResponseDto._({required this.locationConsentAt})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        locationConsentAt, r'LocationConsentResponseDto', 'locationConsentAt');
  }

  @override
  LocationConsentResponseDto rebuild(
          void Function(LocationConsentResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  LocationConsentResponseDtoBuilder toBuilder() =>
      new LocationConsentResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is LocationConsentResponseDto &&
        locationConsentAt == other.locationConsentAt;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, locationConsentAt.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'LocationConsentResponseDto')
          ..add('locationConsentAt', locationConsentAt))
        .toString();
  }
}

class LocationConsentResponseDtoBuilder
    implements
        Builder<LocationConsentResponseDto, LocationConsentResponseDtoBuilder> {
  _$LocationConsentResponseDto? _$v;

  String? _locationConsentAt;
  String? get locationConsentAt => _$this._locationConsentAt;
  set locationConsentAt(String? locationConsentAt) =>
      _$this._locationConsentAt = locationConsentAt;

  LocationConsentResponseDtoBuilder() {
    LocationConsentResponseDto._defaults(this);
  }

  LocationConsentResponseDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _locationConsentAt = $v.locationConsentAt;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(LocationConsentResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$LocationConsentResponseDto;
  }

  @override
  void update(void Function(LocationConsentResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  LocationConsentResponseDto build() => _build();

  _$LocationConsentResponseDto _build() {
    final _$result = _$v ??
        new _$LocationConsentResponseDto._(
            locationConsentAt: BuiltValueNullFieldError.checkNotNull(
                locationConsentAt,
                r'LocationConsentResponseDto',
                'locationConsentAt'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
