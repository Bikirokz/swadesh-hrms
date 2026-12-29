//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'update_document_metadata_dto.g.dart';

/// UpdateDocumentMetadataDto
///
/// Properties:
/// * [category] 
/// * [documentName] 
/// * [description] 
@BuiltValue()
abstract class UpdateDocumentMetadataDto implements Built<UpdateDocumentMetadataDto, UpdateDocumentMetadataDtoBuilder> {
  @BuiltValueField(wireName: r'category')
  UpdateDocumentMetadataDtoCategoryEnum? get category;
  // enum categoryEnum {  IDENTITY,  ADDRESS_PROOF,  EDUCATIONAL_CERTIFICATE,  EMPLOYMENT_AGREEMENT,  JOINING_DOCUMENT,  OTHER,  };

  @BuiltValueField(wireName: r'document_name')
  String? get documentName;

  @BuiltValueField(wireName: r'description')
  String? get description;

  UpdateDocumentMetadataDto._();

  factory UpdateDocumentMetadataDto([void updates(UpdateDocumentMetadataDtoBuilder b)]) = _$UpdateDocumentMetadataDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(UpdateDocumentMetadataDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<UpdateDocumentMetadataDto> get serializer => _$UpdateDocumentMetadataDtoSerializer();
}

class _$UpdateDocumentMetadataDtoSerializer implements PrimitiveSerializer<UpdateDocumentMetadataDto> {
  @override
  final Iterable<Type> types = const [UpdateDocumentMetadataDto, _$UpdateDocumentMetadataDto];

  @override
  final String wireName = r'UpdateDocumentMetadataDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    UpdateDocumentMetadataDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.category != null) {
      yield r'category';
      yield serializers.serialize(
        object.category,
        specifiedType: const FullType(UpdateDocumentMetadataDtoCategoryEnum),
      );
    }
    if (object.documentName != null) {
      yield r'document_name';
      yield serializers.serialize(
        object.documentName,
        specifiedType: const FullType(String),
      );
    }
    if (object.description != null) {
      yield r'description';
      yield serializers.serialize(
        object.description,
        specifiedType: const FullType.nullable(String),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    UpdateDocumentMetadataDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required UpdateDocumentMetadataDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'category':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(UpdateDocumentMetadataDtoCategoryEnum),
          ) as UpdateDocumentMetadataDtoCategoryEnum?;
          if (valueDes == null) continue;
          result.category = valueDes;
          break;
        case r'document_name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.documentName = valueDes;
          break;
        case r'description':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.description = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  UpdateDocumentMetadataDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = UpdateDocumentMetadataDtoBuilder();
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


class UpdateDocumentMetadataDtoCategoryEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'IDENTITY')
  static const UpdateDocumentMetadataDtoCategoryEnum IDENTITY = _$updateDocumentMetadataDtoCategoryEnum_IDENTITY;
  @BuiltValueEnumConst(wireName: r'ADDRESS_PROOF')
  static const UpdateDocumentMetadataDtoCategoryEnum ADDRESS_PROOF = _$updateDocumentMetadataDtoCategoryEnum_ADDRESS_PROOF;
  @BuiltValueEnumConst(wireName: r'EDUCATIONAL_CERTIFICATE')
  static const UpdateDocumentMetadataDtoCategoryEnum EDUCATIONAL_CERTIFICATE = _$updateDocumentMetadataDtoCategoryEnum_EDUCATIONAL_CERTIFICATE;
  @BuiltValueEnumConst(wireName: r'EMPLOYMENT_AGREEMENT')
  static const UpdateDocumentMetadataDtoCategoryEnum EMPLOYMENT_AGREEMENT = _$updateDocumentMetadataDtoCategoryEnum_EMPLOYMENT_AGREEMENT;
  @BuiltValueEnumConst(wireName: r'JOINING_DOCUMENT')
  static const UpdateDocumentMetadataDtoCategoryEnum JOINING_DOCUMENT = _$updateDocumentMetadataDtoCategoryEnum_JOINING_DOCUMENT;
  @BuiltValueEnumConst(wireName: r'OTHER')
  static const UpdateDocumentMetadataDtoCategoryEnum OTHER = _$updateDocumentMetadataDtoCategoryEnum_OTHER;

  static Serializer<UpdateDocumentMetadataDtoCategoryEnum> get serializer => _$updateDocumentMetadataDtoCategoryEnumSerializer;

  const UpdateDocumentMetadataDtoCategoryEnum._(String name): super(name);

  static BuiltSet<UpdateDocumentMetadataDtoCategoryEnum> get values => _$updateDocumentMetadataDtoCategoryEnumValues;
  static UpdateDocumentMetadataDtoCategoryEnum valueOf(String name) => _$updateDocumentMetadataDtoCategoryEnumValueOf(name);
}

