//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'deactivate_user_dto.g.dart';

/// DeactivateUserDto
///
/// Properties:
/// * [dateOfExit] 
/// * [exitReason] 
@BuiltValue()
abstract class DeactivateUserDto implements Built<DeactivateUserDto, DeactivateUserDtoBuilder> {
  @BuiltValueField(wireName: r'date_of_exit')
  String? get dateOfExit;

  @BuiltValueField(wireName: r'exit_reason')
  String? get exitReason;

  DeactivateUserDto._();

  factory DeactivateUserDto([void updates(DeactivateUserDtoBuilder b)]) = _$DeactivateUserDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(DeactivateUserDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<DeactivateUserDto> get serializer => _$DeactivateUserDtoSerializer();
}

class _$DeactivateUserDtoSerializer implements PrimitiveSerializer<DeactivateUserDto> {
  @override
  final Iterable<Type> types = const [DeactivateUserDto, _$DeactivateUserDto];

  @override
  final String wireName = r'DeactivateUserDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    DeactivateUserDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.dateOfExit != null) {
      yield r'date_of_exit';
      yield serializers.serialize(
        object.dateOfExit,
        specifiedType: const FullType(String),
      );
    }
    if (object.exitReason != null) {
      yield r'exit_reason';
      yield serializers.serialize(
        object.exitReason,
        specifiedType: const FullType(String),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    DeactivateUserDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required DeactivateUserDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'date_of_exit':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.dateOfExit = valueDes;
          break;
        case r'exit_reason':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.exitReason = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  DeactivateUserDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = DeactivateUserDtoBuilder();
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


