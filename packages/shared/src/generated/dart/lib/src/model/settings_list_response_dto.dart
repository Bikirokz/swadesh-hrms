//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:hrms_api_client/src/model/settings_item_dto.dart';
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'settings_list_response_dto.g.dart';

/// SettingsListResponseDto
///
/// Properties:
/// * [items] 
@BuiltValue()
abstract class SettingsListResponseDto implements Built<SettingsListResponseDto, SettingsListResponseDtoBuilder> {
  @BuiltValueField(wireName: r'items')
  BuiltList<SettingsItemDto> get items;

  SettingsListResponseDto._();

  factory SettingsListResponseDto([void updates(SettingsListResponseDtoBuilder b)]) = _$SettingsListResponseDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(SettingsListResponseDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<SettingsListResponseDto> get serializer => _$SettingsListResponseDtoSerializer();
}

class _$SettingsListResponseDtoSerializer implements PrimitiveSerializer<SettingsListResponseDto> {
  @override
  final Iterable<Type> types = const [SettingsListResponseDto, _$SettingsListResponseDto];

  @override
  final String wireName = r'SettingsListResponseDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    SettingsListResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'items';
    yield serializers.serialize(
      object.items,
      specifiedType: const FullType(BuiltList, [FullType(SettingsItemDto)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    SettingsListResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required SettingsListResponseDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'items':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(SettingsItemDto)]),
          ) as BuiltList<SettingsItemDto>;
          result.items.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  SettingsListResponseDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = SettingsListResponseDtoBuilder();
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


