//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'location_consent_response_dto.g.dart';

/// LocationConsentResponseDto
///
/// Properties:
/// * [locationConsentAt] 
@BuiltValue()
abstract class LocationConsentResponseDto implements Built<LocationConsentResponseDto, LocationConsentResponseDtoBuilder> {
  @BuiltValueField(wireName: r'locationConsentAt')
  String get locationConsentAt;

  LocationConsentResponseDto._();

  factory LocationConsentResponseDto([void updates(LocationConsentResponseDtoBuilder b)]) = _$LocationConsentResponseDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(LocationConsentResponseDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<LocationConsentResponseDto> get serializer => _$LocationConsentResponseDtoSerializer();
}

class _$LocationConsentResponseDtoSerializer implements PrimitiveSerializer<LocationConsentResponseDto> {
  @override
  final Iterable<Type> types = const [LocationConsentResponseDto, _$LocationConsentResponseDto];

  @override
  final String wireName = r'LocationConsentResponseDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    LocationConsentResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'locationConsentAt';
    yield serializers.serialize(
      object.locationConsentAt,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    LocationConsentResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required LocationConsentResponseDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'locationConsentAt':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.locationConsentAt = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  LocationConsentResponseDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = LocationConsentResponseDtoBuilder();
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


