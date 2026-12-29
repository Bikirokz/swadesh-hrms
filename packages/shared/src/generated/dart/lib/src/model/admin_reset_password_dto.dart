//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'admin_reset_password_dto.g.dart';

/// AdminResetPasswordDto
///
/// Properties:
/// * [sendCredentials] 
@BuiltValue()
abstract class AdminResetPasswordDto implements Built<AdminResetPasswordDto, AdminResetPasswordDtoBuilder> {
  @BuiltValueField(wireName: r'send_credentials')
  bool? get sendCredentials;

  AdminResetPasswordDto._();

  factory AdminResetPasswordDto([void updates(AdminResetPasswordDtoBuilder b)]) = _$AdminResetPasswordDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(AdminResetPasswordDtoBuilder b) => b
      ..sendCredentials = false;

  @BuiltValueSerializer(custom: true)
  static Serializer<AdminResetPasswordDto> get serializer => _$AdminResetPasswordDtoSerializer();
}

class _$AdminResetPasswordDtoSerializer implements PrimitiveSerializer<AdminResetPasswordDto> {
  @override
  final Iterable<Type> types = const [AdminResetPasswordDto, _$AdminResetPasswordDto];

  @override
  final String wireName = r'AdminResetPasswordDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    AdminResetPasswordDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.sendCredentials != null) {
      yield r'send_credentials';
      yield serializers.serialize(
        object.sendCredentials,
        specifiedType: const FullType(bool),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    AdminResetPasswordDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required AdminResetPasswordDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'send_credentials':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(bool),
          ) as bool?;
          if (valueDes == null) continue;
          result.sendCredentials = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  AdminResetPasswordDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = AdminResetPasswordDtoBuilder();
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


