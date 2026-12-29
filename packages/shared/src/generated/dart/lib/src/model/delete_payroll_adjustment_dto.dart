//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'delete_payroll_adjustment_dto.g.dart';

/// DeletePayrollAdjustmentDto
///
/// Properties:
/// * [reason] 
@BuiltValue()
abstract class DeletePayrollAdjustmentDto implements Built<DeletePayrollAdjustmentDto, DeletePayrollAdjustmentDtoBuilder> {
  @BuiltValueField(wireName: r'reason')
  String get reason;

  DeletePayrollAdjustmentDto._();

  factory DeletePayrollAdjustmentDto([void updates(DeletePayrollAdjustmentDtoBuilder b)]) = _$DeletePayrollAdjustmentDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(DeletePayrollAdjustmentDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<DeletePayrollAdjustmentDto> get serializer => _$DeletePayrollAdjustmentDtoSerializer();
}

class _$DeletePayrollAdjustmentDtoSerializer implements PrimitiveSerializer<DeletePayrollAdjustmentDto> {
  @override
  final Iterable<Type> types = const [DeletePayrollAdjustmentDto, _$DeletePayrollAdjustmentDto];

  @override
  final String wireName = r'DeletePayrollAdjustmentDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    DeletePayrollAdjustmentDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'reason';
    yield serializers.serialize(
      object.reason,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    DeletePayrollAdjustmentDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required DeletePayrollAdjustmentDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'reason':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.reason = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  DeletePayrollAdjustmentDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = DeletePayrollAdjustmentDtoBuilder();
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


