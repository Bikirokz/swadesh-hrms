//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'update_device_token_dto.g.dart';

/// UpdateDeviceTokenDto
///
/// Properties:
/// * [fcmDeviceToken] 
@BuiltValue()
abstract class UpdateDeviceTokenDto implements Built<UpdateDeviceTokenDto, UpdateDeviceTokenDtoBuilder> {
  @BuiltValueField(wireName: r'fcm_device_token')
  String get fcmDeviceToken;

  UpdateDeviceTokenDto._();

  factory UpdateDeviceTokenDto([void updates(UpdateDeviceTokenDtoBuilder b)]) = _$UpdateDeviceTokenDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(UpdateDeviceTokenDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<UpdateDeviceTokenDto> get serializer => _$UpdateDeviceTokenDtoSerializer();
}

class _$UpdateDeviceTokenDtoSerializer implements PrimitiveSerializer<UpdateDeviceTokenDto> {
  @override
  final Iterable<Type> types = const [UpdateDeviceTokenDto, _$UpdateDeviceTokenDto];

  @override
  final String wireName = r'UpdateDeviceTokenDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    UpdateDeviceTokenDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'fcm_device_token';
    yield serializers.serialize(
      object.fcmDeviceToken,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    UpdateDeviceTokenDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required UpdateDeviceTokenDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'fcm_device_token':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.fcmDeviceToken = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  UpdateDeviceTokenDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = UpdateDeviceTokenDtoBuilder();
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


