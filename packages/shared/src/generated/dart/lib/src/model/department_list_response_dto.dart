//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:hrms_api_client/src/model/department_response_dto.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'department_list_response_dto.g.dart';

/// DepartmentListResponseDto
///
/// Properties:
/// * [items] 
@BuiltValue()
abstract class DepartmentListResponseDto implements Built<DepartmentListResponseDto, DepartmentListResponseDtoBuilder> {
  @BuiltValueField(wireName: r'items')
  BuiltList<DepartmentResponseDto> get items;

  DepartmentListResponseDto._();

  factory DepartmentListResponseDto([void updates(DepartmentListResponseDtoBuilder b)]) = _$DepartmentListResponseDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(DepartmentListResponseDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<DepartmentListResponseDto> get serializer => _$DepartmentListResponseDtoSerializer();
}

class _$DepartmentListResponseDtoSerializer implements PrimitiveSerializer<DepartmentListResponseDto> {
  @override
  final Iterable<Type> types = const [DepartmentListResponseDto, _$DepartmentListResponseDto];

  @override
  final String wireName = r'DepartmentListResponseDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    DepartmentListResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'items';
    yield serializers.serialize(
      object.items,
      specifiedType: const FullType(BuiltList, [FullType(DepartmentResponseDto)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    DepartmentListResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required DepartmentListResponseDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'items':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(DepartmentResponseDto)]),
          ) as BuiltList<DepartmentResponseDto>;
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
  DepartmentListResponseDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = DepartmentListResponseDtoBuilder();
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


