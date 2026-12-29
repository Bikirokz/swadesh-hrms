// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'health_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const HealthResponseDtoStatusEnum _$healthResponseDtoStatusEnum_ok =
    const HealthResponseDtoStatusEnum._('ok');
const HealthResponseDtoStatusEnum _$healthResponseDtoStatusEnum_degraded =
    const HealthResponseDtoStatusEnum._('degraded');

HealthResponseDtoStatusEnum _$healthResponseDtoStatusEnumValueOf(String name) {
  switch (name) {
    case 'ok':
      return _$healthResponseDtoStatusEnum_ok;
    case 'degraded':
      return _$healthResponseDtoStatusEnum_degraded;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<HealthResponseDtoStatusEnum>
    _$healthResponseDtoStatusEnumValues = new BuiltSet<
        HealthResponseDtoStatusEnum>(const <HealthResponseDtoStatusEnum>[
  _$healthResponseDtoStatusEnum_ok,
  _$healthResponseDtoStatusEnum_degraded,
]);

Serializer<HealthResponseDtoStatusEnum>
    _$healthResponseDtoStatusEnumSerializer =
    new _$HealthResponseDtoStatusEnumSerializer();

class _$HealthResponseDtoStatusEnumSerializer
    implements PrimitiveSerializer<HealthResponseDtoStatusEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'ok': 'ok',
    'degraded': 'degraded',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'ok': 'ok',
    'degraded': 'degraded',
  };

  @override
  final Iterable<Type> types = const <Type>[HealthResponseDtoStatusEnum];
  @override
  final String wireName = 'HealthResponseDtoStatusEnum';

  @override
  Object serialize(Serializers serializers, HealthResponseDtoStatusEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  HealthResponseDtoStatusEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      HealthResponseDtoStatusEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$HealthResponseDto extends HealthResponseDto {
  @override
  final HealthResponseDtoStatusEnum status;
  @override
  final String timestamp;
  @override
  final HealthChecksDto checks;

  factory _$HealthResponseDto(
          [void Function(HealthResponseDtoBuilder)? updates]) =>
      (new HealthResponseDtoBuilder()..update(updates))._build();

  _$HealthResponseDto._(
      {required this.status, required this.timestamp, required this.checks})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        status, r'HealthResponseDto', 'status');
    BuiltValueNullFieldError.checkNotNull(
        timestamp, r'HealthResponseDto', 'timestamp');
    BuiltValueNullFieldError.checkNotNull(
        checks, r'HealthResponseDto', 'checks');
  }

  @override
  HealthResponseDto rebuild(void Function(HealthResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  HealthResponseDtoBuilder toBuilder() =>
      new HealthResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is HealthResponseDto &&
        status == other.status &&
        timestamp == other.timestamp &&
        checks == other.checks;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, status.hashCode);
    _$hash = $jc(_$hash, timestamp.hashCode);
    _$hash = $jc(_$hash, checks.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'HealthResponseDto')
          ..add('status', status)
          ..add('timestamp', timestamp)
          ..add('checks', checks))
        .toString();
  }
}

class HealthResponseDtoBuilder
    implements Builder<HealthResponseDto, HealthResponseDtoBuilder> {
  _$HealthResponseDto? _$v;

  HealthResponseDtoStatusEnum? _status;
  HealthResponseDtoStatusEnum? get status => _$this._status;
  set status(HealthResponseDtoStatusEnum? status) => _$this._status = status;

  String? _timestamp;
  String? get timestamp => _$this._timestamp;
  set timestamp(String? timestamp) => _$this._timestamp = timestamp;

  HealthChecksDtoBuilder? _checks;
  HealthChecksDtoBuilder get checks =>
      _$this._checks ??= new HealthChecksDtoBuilder();
  set checks(HealthChecksDtoBuilder? checks) => _$this._checks = checks;

  HealthResponseDtoBuilder() {
    HealthResponseDto._defaults(this);
  }

  HealthResponseDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _status = $v.status;
      _timestamp = $v.timestamp;
      _checks = $v.checks.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(HealthResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$HealthResponseDto;
  }

  @override
  void update(void Function(HealthResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  HealthResponseDto build() => _build();

  _$HealthResponseDto _build() {
    _$HealthResponseDto _$result;
    try {
      _$result = _$v ??
          new _$HealthResponseDto._(
              status: BuiltValueNullFieldError.checkNotNull(
                  status, r'HealthResponseDto', 'status'),
              timestamp: BuiltValueNullFieldError.checkNotNull(
                  timestamp, r'HealthResponseDto', 'timestamp'),
              checks: checks.build());
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'checks';
        checks.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'HealthResponseDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
