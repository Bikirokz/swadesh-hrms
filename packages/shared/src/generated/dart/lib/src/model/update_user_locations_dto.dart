//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'update_user_locations_dto.g.dart';

/// UpdateUserLocationsDto
///
/// Properties:
/// * [locationIds] 
@BuiltValue()
abstract class UpdateUserLocationsDto implements Built<UpdateUserLocationsDto, UpdateUserLocationsDtoBuilder> {
  @BuiltValueField(wireName: r'location_ids')
  BuiltList<String> get locationIds;

  UpdateUserLocationsDto._();

  factory UpdateUserLocationsDto([void updates(UpdateUserLocationsDtoBuilder b)]) = _$UpdateUserLocationsDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(UpdateUserLocationsDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<UpdateUserLocationsDto> get serializer => _$UpdateUserLocationsDtoSerializer();
}

class _$UpdateUserLocationsDtoSerializer implements PrimitiveSerializer<UpdateUserLocationsDto> {
  @override
  final Iterable<Type> types = const [UpdateUserLocationsDto, _$UpdateUserLocationsDto];

  @override
  final String wireName = r'UpdateUserLocationsDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    UpdateUserLocationsDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'location_ids';
    yield serializers.serialize(
      object.locationIds,
      specifiedType: const FullType(BuiltList, [FullType(String)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    UpdateUserLocationsDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required UpdateUserLocationsDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'location_ids':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(String)]),
          ) as BuiltList<String>;
          result.locationIds.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  UpdateUserLocationsDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = UpdateUserLocationsDtoBuilder();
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


