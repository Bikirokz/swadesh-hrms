//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'create_weekoff_request_dto.g.dart';

/// CreateWeekoffRequestDto
///
/// Properties:
/// * [weekoffDate] 
/// * [reason] 
@BuiltValue()
abstract class CreateWeekoffRequestDto implements Built<CreateWeekoffRequestDto, CreateWeekoffRequestDtoBuilder> {
  @BuiltValueField(wireName: r'weekoff_date')
  String get weekoffDate;

  @BuiltValueField(wireName: r'reason')
  String get reason;

  CreateWeekoffRequestDto._();

  factory CreateWeekoffRequestDto([void updates(CreateWeekoffRequestDtoBuilder b)]) = _$CreateWeekoffRequestDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CreateWeekoffRequestDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<CreateWeekoffRequestDto> get serializer => _$CreateWeekoffRequestDtoSerializer();
}

class _$CreateWeekoffRequestDtoSerializer implements PrimitiveSerializer<CreateWeekoffRequestDto> {
  @override
  final Iterable<Type> types = const [CreateWeekoffRequestDto, _$CreateWeekoffRequestDto];

  @override
  final String wireName = r'CreateWeekoffRequestDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CreateWeekoffRequestDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'weekoff_date';
    yield serializers.serialize(
      object.weekoffDate,
      specifiedType: const FullType(String),
    );
    yield r'reason';
    yield serializers.serialize(
      object.reason,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    CreateWeekoffRequestDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CreateWeekoffRequestDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'weekoff_date':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.weekoffDate = valueDes;
          break;
        case r'reason':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.reason = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  CreateWeekoffRequestDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CreateWeekoffRequestDtoBuilder();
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


