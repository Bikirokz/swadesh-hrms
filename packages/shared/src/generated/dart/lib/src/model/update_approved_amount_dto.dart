//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'update_approved_amount_dto.g.dart';

/// UpdateApprovedAmountDto
///
/// Properties:
/// * [approvedAmount] - Integer paise
/// * [approvalRemark] 
@BuiltValue()
abstract class UpdateApprovedAmountDto implements Built<UpdateApprovedAmountDto, UpdateApprovedAmountDtoBuilder> {
  /// Integer paise
  @BuiltValueField(wireName: r'approved_amount')
  num get approvedAmount;

  @BuiltValueField(wireName: r'approval_remark')
  String? get approvalRemark;

  UpdateApprovedAmountDto._();

  factory UpdateApprovedAmountDto([void updates(UpdateApprovedAmountDtoBuilder b)]) = _$UpdateApprovedAmountDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(UpdateApprovedAmountDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<UpdateApprovedAmountDto> get serializer => _$UpdateApprovedAmountDtoSerializer();
}

class _$UpdateApprovedAmountDtoSerializer implements PrimitiveSerializer<UpdateApprovedAmountDto> {
  @override
  final Iterable<Type> types = const [UpdateApprovedAmountDto, _$UpdateApprovedAmountDto];

  @override
  final String wireName = r'UpdateApprovedAmountDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    UpdateApprovedAmountDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'approved_amount';
    yield serializers.serialize(
      object.approvedAmount,
      specifiedType: const FullType(num),
    );
    if (object.approvalRemark != null) {
      yield r'approval_remark';
      yield serializers.serialize(
        object.approvalRemark,
        specifiedType: const FullType(String),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    UpdateApprovedAmountDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required UpdateApprovedAmountDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'approved_amount':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.approvedAmount = valueDes;
          break;
        case r'approval_remark':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.approvalRemark = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  UpdateApprovedAmountDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = UpdateApprovedAmountDtoBuilder();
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


