//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'update_emergency_contact_dto.g.dart';

/// UpdateEmergencyContactDto
///
/// Properties:
/// * [emergencyContactName] 
/// * [emergencyContactPhone] 
/// * [emergencyContactRelation] 
@BuiltValue()
abstract class UpdateEmergencyContactDto implements Built<UpdateEmergencyContactDto, UpdateEmergencyContactDtoBuilder> {
  @BuiltValueField(wireName: r'emergency_contact_name')
  String? get emergencyContactName;

  @BuiltValueField(wireName: r'emergency_contact_phone')
  String? get emergencyContactPhone;

  @BuiltValueField(wireName: r'emergency_contact_relation')
  String? get emergencyContactRelation;

  UpdateEmergencyContactDto._();

  factory UpdateEmergencyContactDto([void updates(UpdateEmergencyContactDtoBuilder b)]) = _$UpdateEmergencyContactDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(UpdateEmergencyContactDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<UpdateEmergencyContactDto> get serializer => _$UpdateEmergencyContactDtoSerializer();
}

class _$UpdateEmergencyContactDtoSerializer implements PrimitiveSerializer<UpdateEmergencyContactDto> {
  @override
  final Iterable<Type> types = const [UpdateEmergencyContactDto, _$UpdateEmergencyContactDto];

  @override
  final String wireName = r'UpdateEmergencyContactDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    UpdateEmergencyContactDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.emergencyContactName != null) {
      yield r'emergency_contact_name';
      yield serializers.serialize(
        object.emergencyContactName,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.emergencyContactPhone != null) {
      yield r'emergency_contact_phone';
      yield serializers.serialize(
        object.emergencyContactPhone,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.emergencyContactRelation != null) {
      yield r'emergency_contact_relation';
      yield serializers.serialize(
        object.emergencyContactRelation,
        specifiedType: const FullType.nullable(String),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    UpdateEmergencyContactDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required UpdateEmergencyContactDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'emergency_contact_name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.emergencyContactName = valueDes;
          break;
        case r'emergency_contact_phone':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.emergencyContactPhone = valueDes;
          break;
        case r'emergency_contact_relation':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.emergencyContactRelation = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  UpdateEmergencyContactDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = UpdateEmergencyContactDtoBuilder();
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


