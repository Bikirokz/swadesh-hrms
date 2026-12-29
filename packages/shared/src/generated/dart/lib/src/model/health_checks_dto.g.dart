// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'health_checks_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const HealthChecksDtoPostgresEnum _$healthChecksDtoPostgresEnum_up =
    const HealthChecksDtoPostgresEnum._('up');
const HealthChecksDtoPostgresEnum _$healthChecksDtoPostgresEnum_down =
    const HealthChecksDtoPostgresEnum._('down');

HealthChecksDtoPostgresEnum _$healthChecksDtoPostgresEnumValueOf(String name) {
  switch (name) {
    case 'up':
      return _$healthChecksDtoPostgresEnum_up;
    case 'down':
      return _$healthChecksDtoPostgresEnum_down;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<HealthChecksDtoPostgresEnum>
    _$healthChecksDtoPostgresEnumValues = new BuiltSet<
        HealthChecksDtoPostgresEnum>(const <HealthChecksDtoPostgresEnum>[
  _$healthChecksDtoPostgresEnum_up,
  _$healthChecksDtoPostgresEnum_down,
]);

const HealthChecksDtoRedisEnum _$healthChecksDtoRedisEnum_up =
    const HealthChecksDtoRedisEnum._('up');
const HealthChecksDtoRedisEnum _$healthChecksDtoRedisEnum_down =
    const HealthChecksDtoRedisEnum._('down');

HealthChecksDtoRedisEnum _$healthChecksDtoRedisEnumValueOf(String name) {
  switch (name) {
    case 'up':
      return _$healthChecksDtoRedisEnum_up;
    case 'down':
      return _$healthChecksDtoRedisEnum_down;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<HealthChecksDtoRedisEnum> _$healthChecksDtoRedisEnumValues =
    new BuiltSet<HealthChecksDtoRedisEnum>(const <HealthChecksDtoRedisEnum>[
  _$healthChecksDtoRedisEnum_up,
  _$healthChecksDtoRedisEnum_down,
]);

const HealthChecksDtoMinioEnum _$healthChecksDtoMinioEnum_up =
    const HealthChecksDtoMinioEnum._('up');
const HealthChecksDtoMinioEnum _$healthChecksDtoMinioEnum_down =
    const HealthChecksDtoMinioEnum._('down');

HealthChecksDtoMinioEnum _$healthChecksDtoMinioEnumValueOf(String name) {
  switch (name) {
    case 'up':
      return _$healthChecksDtoMinioEnum_up;
    case 'down':
      return _$healthChecksDtoMinioEnum_down;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<HealthChecksDtoMinioEnum> _$healthChecksDtoMinioEnumValues =
    new BuiltSet<HealthChecksDtoMinioEnum>(const <HealthChecksDtoMinioEnum>[
  _$healthChecksDtoMinioEnum_up,
  _$healthChecksDtoMinioEnum_down,
]);

Serializer<HealthChecksDtoPostgresEnum>
    _$healthChecksDtoPostgresEnumSerializer =
    new _$HealthChecksDtoPostgresEnumSerializer();
Serializer<HealthChecksDtoRedisEnum> _$healthChecksDtoRedisEnumSerializer =
    new _$HealthChecksDtoRedisEnumSerializer();
Serializer<HealthChecksDtoMinioEnum> _$healthChecksDtoMinioEnumSerializer =
    new _$HealthChecksDtoMinioEnumSerializer();

class _$HealthChecksDtoPostgresEnumSerializer
    implements PrimitiveSerializer<HealthChecksDtoPostgresEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'up': 'up',
    'down': 'down',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'up': 'up',
    'down': 'down',
  };

  @override
  final Iterable<Type> types = const <Type>[HealthChecksDtoPostgresEnum];
  @override
  final String wireName = 'HealthChecksDtoPostgresEnum';

  @override
  Object serialize(Serializers serializers, HealthChecksDtoPostgresEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  HealthChecksDtoPostgresEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      HealthChecksDtoPostgresEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$HealthChecksDtoRedisEnumSerializer
    implements PrimitiveSerializer<HealthChecksDtoRedisEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'up': 'up',
    'down': 'down',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'up': 'up',
    'down': 'down',
  };

  @override
  final Iterable<Type> types = const <Type>[HealthChecksDtoRedisEnum];
  @override
  final String wireName = 'HealthChecksDtoRedisEnum';

  @override
  Object serialize(Serializers serializers, HealthChecksDtoRedisEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  HealthChecksDtoRedisEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      HealthChecksDtoRedisEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$HealthChecksDtoMinioEnumSerializer
    implements PrimitiveSerializer<HealthChecksDtoMinioEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'up': 'up',
    'down': 'down',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'up': 'up',
    'down': 'down',
  };

  @override
  final Iterable<Type> types = const <Type>[HealthChecksDtoMinioEnum];
  @override
  final String wireName = 'HealthChecksDtoMinioEnum';

  @override
  Object serialize(Serializers serializers, HealthChecksDtoMinioEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  HealthChecksDtoMinioEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      HealthChecksDtoMinioEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$HealthChecksDto extends HealthChecksDto {
  @override
  final HealthChecksDtoPostgresEnum postgres;
  @override
  final HealthChecksDtoRedisEnum redis;
  @override
  final HealthChecksDtoMinioEnum minio;

  factory _$HealthChecksDto([void Function(HealthChecksDtoBuilder)? updates]) =>
      (new HealthChecksDtoBuilder()..update(updates))._build();

  _$HealthChecksDto._(
      {required this.postgres, required this.redis, required this.minio})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        postgres, r'HealthChecksDto', 'postgres');
    BuiltValueNullFieldError.checkNotNull(redis, r'HealthChecksDto', 'redis');
    BuiltValueNullFieldError.checkNotNull(minio, r'HealthChecksDto', 'minio');
  }

  @override
  HealthChecksDto rebuild(void Function(HealthChecksDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  HealthChecksDtoBuilder toBuilder() =>
      new HealthChecksDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is HealthChecksDto &&
        postgres == other.postgres &&
        redis == other.redis &&
        minio == other.minio;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, postgres.hashCode);
    _$hash = $jc(_$hash, redis.hashCode);
    _$hash = $jc(_$hash, minio.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'HealthChecksDto')
          ..add('postgres', postgres)
          ..add('redis', redis)
          ..add('minio', minio))
        .toString();
  }
}

class HealthChecksDtoBuilder
    implements Builder<HealthChecksDto, HealthChecksDtoBuilder> {
  _$HealthChecksDto? _$v;

  HealthChecksDtoPostgresEnum? _postgres;
  HealthChecksDtoPostgresEnum? get postgres => _$this._postgres;
  set postgres(HealthChecksDtoPostgresEnum? postgres) =>
      _$this._postgres = postgres;

  HealthChecksDtoRedisEnum? _redis;
  HealthChecksDtoRedisEnum? get redis => _$this._redis;
  set redis(HealthChecksDtoRedisEnum? redis) => _$this._redis = redis;

  HealthChecksDtoMinioEnum? _minio;
  HealthChecksDtoMinioEnum? get minio => _$this._minio;
  set minio(HealthChecksDtoMinioEnum? minio) => _$this._minio = minio;

  HealthChecksDtoBuilder() {
    HealthChecksDto._defaults(this);
  }

  HealthChecksDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _postgres = $v.postgres;
      _redis = $v.redis;
      _minio = $v.minio;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(HealthChecksDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$HealthChecksDto;
  }

  @override
  void update(void Function(HealthChecksDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  HealthChecksDto build() => _build();

  _$HealthChecksDto _build() {
    final _$result = _$v ??
        new _$HealthChecksDto._(
            postgres: BuiltValueNullFieldError.checkNotNull(
                postgres, r'HealthChecksDto', 'postgres'),
            redis: BuiltValueNullFieldError.checkNotNull(
                redis, r'HealthChecksDto', 'redis'),
            minio: BuiltValueNullFieldError.checkNotNull(
                minio, r'HealthChecksDto', 'minio'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
