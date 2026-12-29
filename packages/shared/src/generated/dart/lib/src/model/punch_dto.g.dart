// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'punch_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const PunchDtoSource_Enum _$punchDtoSourceEnum_APP =
    const PunchDtoSource_Enum._('APP');
const PunchDtoSource_Enum _$punchDtoSourceEnum_WEB =
    const PunchDtoSource_Enum._('WEB');

PunchDtoSource_Enum _$punchDtoSourceEnumValueOf(String name) {
  switch (name) {
    case 'APP':
      return _$punchDtoSourceEnum_APP;
    case 'WEB':
      return _$punchDtoSourceEnum_WEB;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<PunchDtoSource_Enum> _$punchDtoSourceEnumValues =
    new BuiltSet<PunchDtoSource_Enum>(const <PunchDtoSource_Enum>[
  _$punchDtoSourceEnum_APP,
  _$punchDtoSourceEnum_WEB,
]);

Serializer<PunchDtoSource_Enum> _$punchDtoSourceEnumSerializer =
    new _$PunchDtoSource_EnumSerializer();

class _$PunchDtoSource_EnumSerializer
    implements PrimitiveSerializer<PunchDtoSource_Enum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'APP': 'APP',
    'WEB': 'WEB',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'APP': 'APP',
    'WEB': 'WEB',
  };

  @override
  final Iterable<Type> types = const <Type>[PunchDtoSource_Enum];
  @override
  final String wireName = 'PunchDtoSource_Enum';

  @override
  Object serialize(Serializers serializers, PunchDtoSource_Enum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  PunchDtoSource_Enum deserialize(Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      PunchDtoSource_Enum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$PunchDto extends PunchDto {
  @override
  final num lat;
  @override
  final num lng;
  @override
  final num accuracyM;
  @override
  final String capturedAt;
  @override
  final String? deviceId;
  @override
  final bool isMock;
  @override
  final PunchDtoSource_Enum? source_;
  @override
  final String? playIntegrityToken;

  factory _$PunchDto([void Function(PunchDtoBuilder)? updates]) =>
      (new PunchDtoBuilder()..update(updates))._build();

  _$PunchDto._(
      {required this.lat,
      required this.lng,
      required this.accuracyM,
      required this.capturedAt,
      this.deviceId,
      required this.isMock,
      this.source_,
      this.playIntegrityToken})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(lat, r'PunchDto', 'lat');
    BuiltValueNullFieldError.checkNotNull(lng, r'PunchDto', 'lng');
    BuiltValueNullFieldError.checkNotNull(accuracyM, r'PunchDto', 'accuracyM');
    BuiltValueNullFieldError.checkNotNull(
        capturedAt, r'PunchDto', 'capturedAt');
    BuiltValueNullFieldError.checkNotNull(isMock, r'PunchDto', 'isMock');
  }

  @override
  PunchDto rebuild(void Function(PunchDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  PunchDtoBuilder toBuilder() => new PunchDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is PunchDto &&
        lat == other.lat &&
        lng == other.lng &&
        accuracyM == other.accuracyM &&
        capturedAt == other.capturedAt &&
        deviceId == other.deviceId &&
        isMock == other.isMock &&
        source_ == other.source_ &&
        playIntegrityToken == other.playIntegrityToken;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, lat.hashCode);
    _$hash = $jc(_$hash, lng.hashCode);
    _$hash = $jc(_$hash, accuracyM.hashCode);
    _$hash = $jc(_$hash, capturedAt.hashCode);
    _$hash = $jc(_$hash, deviceId.hashCode);
    _$hash = $jc(_$hash, isMock.hashCode);
    _$hash = $jc(_$hash, source_.hashCode);
    _$hash = $jc(_$hash, playIntegrityToken.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'PunchDto')
          ..add('lat', lat)
          ..add('lng', lng)
          ..add('accuracyM', accuracyM)
          ..add('capturedAt', capturedAt)
          ..add('deviceId', deviceId)
          ..add('isMock', isMock)
          ..add('source_', source_)
          ..add('playIntegrityToken', playIntegrityToken))
        .toString();
  }
}

class PunchDtoBuilder implements Builder<PunchDto, PunchDtoBuilder> {
  _$PunchDto? _$v;

  num? _lat;
  num? get lat => _$this._lat;
  set lat(num? lat) => _$this._lat = lat;

  num? _lng;
  num? get lng => _$this._lng;
  set lng(num? lng) => _$this._lng = lng;

  num? _accuracyM;
  num? get accuracyM => _$this._accuracyM;
  set accuracyM(num? accuracyM) => _$this._accuracyM = accuracyM;

  String? _capturedAt;
  String? get capturedAt => _$this._capturedAt;
  set capturedAt(String? capturedAt) => _$this._capturedAt = capturedAt;

  String? _deviceId;
  String? get deviceId => _$this._deviceId;
  set deviceId(String? deviceId) => _$this._deviceId = deviceId;

  bool? _isMock;
  bool? get isMock => _$this._isMock;
  set isMock(bool? isMock) => _$this._isMock = isMock;

  PunchDtoSource_Enum? _source_;
  PunchDtoSource_Enum? get source_ => _$this._source_;
  set source_(PunchDtoSource_Enum? source_) => _$this._source_ = source_;

  String? _playIntegrityToken;
  String? get playIntegrityToken => _$this._playIntegrityToken;
  set playIntegrityToken(String? playIntegrityToken) =>
      _$this._playIntegrityToken = playIntegrityToken;

  PunchDtoBuilder() {
    PunchDto._defaults(this);
  }

  PunchDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _lat = $v.lat;
      _lng = $v.lng;
      _accuracyM = $v.accuracyM;
      _capturedAt = $v.capturedAt;
      _deviceId = $v.deviceId;
      _isMock = $v.isMock;
      _source_ = $v.source_;
      _playIntegrityToken = $v.playIntegrityToken;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(PunchDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$PunchDto;
  }

  @override
  void update(void Function(PunchDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  PunchDto build() => _build();

  _$PunchDto _build() {
    final _$result = _$v ??
        new _$PunchDto._(
            lat: BuiltValueNullFieldError.checkNotNull(lat, r'PunchDto', 'lat'),
            lng: BuiltValueNullFieldError.checkNotNull(lng, r'PunchDto', 'lng'),
            accuracyM: BuiltValueNullFieldError.checkNotNull(
                accuracyM, r'PunchDto', 'accuracyM'),
            capturedAt: BuiltValueNullFieldError.checkNotNull(
                capturedAt, r'PunchDto', 'capturedAt'),
            deviceId: deviceId,
            isMock: BuiltValueNullFieldError.checkNotNull(
                isMock, r'PunchDto', 'isMock'),
            source_: source_,
            playIntegrityToken: playIntegrityToken);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
