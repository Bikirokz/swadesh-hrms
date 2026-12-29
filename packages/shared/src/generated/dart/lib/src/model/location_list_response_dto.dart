//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:hrms_api_client/src/model/location_response_dto.dart';
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'location_list_response_dto.g.dart';

/// LocationListResponseDto
///
/// Properties:
/// * [items] 
@BuiltValue()
abstract class LocationListResponseDto implements Built<LocationListResponseDto, LocationListResponseDtoBuilder> {
  @BuiltValueField(wireName: r'items')
  BuiltList<LocationResponseDto> get items;

  LocationListResponseDto._();

  factory LocationListResponseDto([void updates(LocationListResponseDtoBuilder b)]) = _$LocationListResponseDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(LocationListResponseDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<LocationListResponseDto> get serializer => _$LocationListResponseDtoSerializer();
}

class _$LocationListResponseDtoSerializer implements PrimitiveSerializer<LocationListResponseDto> {
  @override
  final Iterable<Type> types = const [LocationListResponseDto, _$LocationListResponseDto];

  @override
  final String wireName = r'LocationListResponseDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    LocationListResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'items';
    yield serializers.serialize(
      object.items,
      specifiedType: const FullType(BuiltList, [FullType(LocationResponseDto)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    LocationListResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required LocationListResponseDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'items':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(LocationResponseDto)]),
          ) as BuiltList<LocationResponseDto>;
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
  LocationListResponseDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = LocationListResponseDtoBuilder();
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


