//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/json_object.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'update_settings_dto.g.dart';

/// UpdateSettingsDto
///
/// Properties:
/// * [settings] 
@BuiltValue()
abstract class UpdateSettingsDto implements Built<UpdateSettingsDto, UpdateSettingsDtoBuilder> {
  @BuiltValueField(wireName: r'settings')
  JsonObject get settings;

  UpdateSettingsDto._();

  factory UpdateSettingsDto([void updates(UpdateSettingsDtoBuilder b)]) = _$UpdateSettingsDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(UpdateSettingsDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<UpdateSettingsDto> get serializer => _$UpdateSettingsDtoSerializer();
}

class _$UpdateSettingsDtoSerializer implements PrimitiveSerializer<UpdateSettingsDto> {
  @override
  final Iterable<Type> types = const [UpdateSettingsDto, _$UpdateSettingsDto];

  @override
  final String wireName = r'UpdateSettingsDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    UpdateSettingsDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'settings';
    yield serializers.serialize(
      object.settings,
      specifiedType: const FullType(JsonObject),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    UpdateSettingsDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required UpdateSettingsDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'settings':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(JsonObject),
          ) as JsonObject;
          result.settings = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  UpdateSettingsDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = UpdateSettingsDtoBuilder();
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


