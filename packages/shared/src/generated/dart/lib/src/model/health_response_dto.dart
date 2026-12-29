//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:hrms_api_client/src/model/health_checks_dto.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'health_response_dto.g.dart';

/// HealthResponseDto
///
/// Properties:
/// * [status] 
/// * [timestamp] 
/// * [checks] 
@BuiltValue()
abstract class HealthResponseDto implements Built<HealthResponseDto, HealthResponseDtoBuilder> {
  @BuiltValueField(wireName: r'status')
  HealthResponseDtoStatusEnum get status;
  // enum statusEnum {  ok,  degraded,  };

  @BuiltValueField(wireName: r'timestamp')
  String get timestamp;

  @BuiltValueField(wireName: r'checks')
  HealthChecksDto get checks;

  HealthResponseDto._();

  factory HealthResponseDto([void updates(HealthResponseDtoBuilder b)]) = _$HealthResponseDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(HealthResponseDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<HealthResponseDto> get serializer => _$HealthResponseDtoSerializer();
}

class _$HealthResponseDtoSerializer implements PrimitiveSerializer<HealthResponseDto> {
  @override
  final Iterable<Type> types = const [HealthResponseDto, _$HealthResponseDto];

  @override
  final String wireName = r'HealthResponseDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    HealthResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'status';
    yield serializers.serialize(
      object.status,
      specifiedType: const FullType(HealthResponseDtoStatusEnum),
    );
    yield r'timestamp';
    yield serializers.serialize(
      object.timestamp,
      specifiedType: const FullType(String),
    );
    yield r'checks';
    yield serializers.serialize(
      object.checks,
      specifiedType: const FullType(HealthChecksDto),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    HealthResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required HealthResponseDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'status':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(HealthResponseDtoStatusEnum),
          ) as HealthResponseDtoStatusEnum;
          result.status = valueDes;
          break;
        case r'timestamp':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.timestamp = valueDes;
          break;
        case r'checks':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(HealthChecksDto),
          ) as HealthChecksDto;
          result.checks.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  HealthResponseDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = HealthResponseDtoBuilder();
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


class HealthResponseDtoStatusEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'ok')
  static const HealthResponseDtoStatusEnum ok = _$healthResponseDtoStatusEnum_ok;
  @BuiltValueEnumConst(wireName: r'degraded')
  static const HealthResponseDtoStatusEnum degraded = _$healthResponseDtoStatusEnum_degraded;

  static Serializer<HealthResponseDtoStatusEnum> get serializer => _$healthResponseDtoStatusEnumSerializer;

  const HealthResponseDtoStatusEnum._(String name): super(name);

  static BuiltSet<HealthResponseDtoStatusEnum> get values => _$healthResponseDtoStatusEnumValues;
  static HealthResponseDtoStatusEnum valueOf(String name) => _$healthResponseDtoStatusEnumValueOf(name);
}

