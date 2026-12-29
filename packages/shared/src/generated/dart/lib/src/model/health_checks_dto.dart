//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'health_checks_dto.g.dart';

/// HealthChecksDto
///
/// Properties:
/// * [postgres] 
/// * [redis] 
/// * [minio] 
@BuiltValue()
abstract class HealthChecksDto implements Built<HealthChecksDto, HealthChecksDtoBuilder> {
  @BuiltValueField(wireName: r'postgres')
  HealthChecksDtoPostgresEnum get postgres;
  // enum postgresEnum {  up,  down,  };

  @BuiltValueField(wireName: r'redis')
  HealthChecksDtoRedisEnum get redis;
  // enum redisEnum {  up,  down,  };

  @BuiltValueField(wireName: r'minio')
  HealthChecksDtoMinioEnum get minio;
  // enum minioEnum {  up,  down,  };

  HealthChecksDto._();

  factory HealthChecksDto([void updates(HealthChecksDtoBuilder b)]) = _$HealthChecksDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(HealthChecksDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<HealthChecksDto> get serializer => _$HealthChecksDtoSerializer();
}

class _$HealthChecksDtoSerializer implements PrimitiveSerializer<HealthChecksDto> {
  @override
  final Iterable<Type> types = const [HealthChecksDto, _$HealthChecksDto];

  @override
  final String wireName = r'HealthChecksDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    HealthChecksDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'postgres';
    yield serializers.serialize(
      object.postgres,
      specifiedType: const FullType(HealthChecksDtoPostgresEnum),
    );
    yield r'redis';
    yield serializers.serialize(
      object.redis,
      specifiedType: const FullType(HealthChecksDtoRedisEnum),
    );
    yield r'minio';
    yield serializers.serialize(
      object.minio,
      specifiedType: const FullType(HealthChecksDtoMinioEnum),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    HealthChecksDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required HealthChecksDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'postgres':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(HealthChecksDtoPostgresEnum),
          ) as HealthChecksDtoPostgresEnum;
          result.postgres = valueDes;
          break;
        case r'redis':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(HealthChecksDtoRedisEnum),
          ) as HealthChecksDtoRedisEnum;
          result.redis = valueDes;
          break;
        case r'minio':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(HealthChecksDtoMinioEnum),
          ) as HealthChecksDtoMinioEnum;
          result.minio = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  HealthChecksDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = HealthChecksDtoBuilder();
    final serializedList = (serialized as Iterable<Object?>).toList();
    final unhandled = <Object?>[];
    _deserializeProperties(
      serializers,
      serialized,
      specifiedType: specifiedType,
      serializedList: serializedList,
      unhandled: unhandled,
      result: result,
    );
    return result.build();
  }
}


class HealthChecksDtoPostgresEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'up')
  static const HealthChecksDtoPostgresEnum up = _$healthChecksDtoPostgresEnum_up;
  @BuiltValueEnumConst(wireName: r'down')
  static const HealthChecksDtoPostgresEnum down = _$healthChecksDtoPostgresEnum_down;

  static Serializer<HealthChecksDtoPostgresEnum> get serializer => _$healthChecksDtoPostgresEnumSerializer;

  const HealthChecksDtoPostgresEnum._(String name): super(name);

  static BuiltSet<HealthChecksDtoPostgresEnum> get values => _$healthChecksDtoPostgresEnumValues;
  static HealthChecksDtoPostgresEnum valueOf(String name) => _$healthChecksDtoPostgresEnumValueOf(name);
}

class HealthChecksDtoRedisEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'up')
  static const HealthChecksDtoRedisEnum up = _$healthChecksDtoRedisEnum_up;
  @BuiltValueEnumConst(wireName: r'down')
  static const HealthChecksDtoRedisEnum down = _$healthChecksDtoRedisEnum_down;

  static Serializer<HealthChecksDtoRedisEnum> get serializer => _$healthChecksDtoRedisEnumSerializer;

  const HealthChecksDtoRedisEnum._(String name): super(name);

  static BuiltSet<HealthChecksDtoRedisEnum> get values => _$healthChecksDtoRedisEnumValues;
  static HealthChecksDtoRedisEnum valueOf(String name) => _$healthChecksDtoRedisEnumValueOf(name);
}

class HealthChecksDtoMinioEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'up')
  static const HealthChecksDtoMinioEnum up = _$healthChecksDtoMinioEnum_up;
  @BuiltValueEnumConst(wireName: r'down')
  static const HealthChecksDtoMinioEnum down = _$healthChecksDtoMinioEnum_down;

  static Serializer<HealthChecksDtoMinioEnum> get serializer => _$healthChecksDtoMinioEnumSerializer;

  const HealthChecksDtoMinioEnum._(String name): super(name);

  static BuiltSet<HealthChecksDtoMinioEnum> get values => _$healthChecksDtoMinioEnumValues;
  static HealthChecksDtoMinioEnum valueOf(String name) => _$healthChecksDtoMinioEnumValueOf(name);
}

