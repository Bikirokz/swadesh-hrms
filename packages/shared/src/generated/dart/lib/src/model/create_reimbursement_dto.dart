//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'create_reimbursement_dto.g.dart';

/// CreateReimbursementDto
///
/// Properties:
/// * [fromDate] 
/// * [toDate] 
@BuiltValue()
abstract class CreateReimbursementDto implements Built<CreateReimbursementDto, CreateReimbursementDtoBuilder> {
  @BuiltValueField(wireName: r'from_date')
  String get fromDate;

  @BuiltValueField(wireName: r'to_date')
  String get toDate;

  CreateReimbursementDto._();

  factory CreateReimbursementDto([void updates(CreateReimbursementDtoBuilder b)]) = _$CreateReimbursementDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CreateReimbursementDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<CreateReimbursementDto> get serializer => _$CreateReimbursementDtoSerializer();
}

class _$CreateReimbursementDtoSerializer implements PrimitiveSerializer<CreateReimbursementDto> {
  @override
  final Iterable<Type> types = const [CreateReimbursementDto, _$CreateReimbursementDto];

  @override
  final String wireName = r'CreateReimbursementDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CreateReimbursementDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'from_date';
    yield serializers.serialize(
      object.fromDate,
      specifiedType: const FullType(String),
    );
    yield r'to_date';
    yield serializers.serialize(
      object.toDate,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    CreateReimbursementDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CreateReimbursementDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'from_date':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.fromDate = valueDes;
          break;
        case r'to_date':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.toDate = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  CreateReimbursementDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CreateReimbursementDtoBuilder();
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


