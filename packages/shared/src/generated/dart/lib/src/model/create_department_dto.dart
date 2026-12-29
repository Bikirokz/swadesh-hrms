//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'create_department_dto.g.dart';

/// CreateDepartmentDto
///
/// Properties:
/// * [name] 
@BuiltValue()
abstract class CreateDepartmentDto implements Built<CreateDepartmentDto, CreateDepartmentDtoBuilder> {
  @BuiltValueField(wireName: r'name')
  String get name;

  CreateDepartmentDto._();

  factory CreateDepartmentDto([void updates(CreateDepartmentDtoBuilder b)]) = _$CreateDepartmentDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CreateDepartmentDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<CreateDepartmentDto> get serializer => _$CreateDepartmentDtoSerializer();
}

class _$CreateDepartmentDtoSerializer implements PrimitiveSerializer<CreateDepartmentDto> {
  @override
  final Iterable<Type> types = const [CreateDepartmentDto, _$CreateDepartmentDto];

  @override
  final String wireName = r'CreateDepartmentDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CreateDepartmentDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'name';
    yield serializers.serialize(
      object.name,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    CreateDepartmentDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CreateDepartmentDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.name = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  CreateDepartmentDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CreateDepartmentDtoBuilder();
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


