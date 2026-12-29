//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'revoke_weekoff_dto.g.dart';

/// RevokeWeekoffDto
///
/// Properties:
/// * [reason] 
@BuiltValue()
abstract class RevokeWeekoffDto implements Built<RevokeWeekoffDto, RevokeWeekoffDtoBuilder> {
  @BuiltValueField(wireName: r'reason')
  String get reason;

  RevokeWeekoffDto._();

  factory RevokeWeekoffDto([void updates(RevokeWeekoffDtoBuilder b)]) = _$RevokeWeekoffDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(RevokeWeekoffDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<RevokeWeekoffDto> get serializer => _$RevokeWeekoffDtoSerializer();
}

class _$RevokeWeekoffDtoSerializer implements PrimitiveSerializer<RevokeWeekoffDto> {
  @override
  final Iterable<Type> types = const [RevokeWeekoffDto, _$RevokeWeekoffDto];

  @override
  final String wireName = r'RevokeWeekoffDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    RevokeWeekoffDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'reason';
    yield serializers.serialize(
      object.reason,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    RevokeWeekoffDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required RevokeWeekoffDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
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
  RevokeWeekoffDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = RevokeWeekoffDtoBuilder();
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


