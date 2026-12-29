//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'update_payroll_adjustment_dto.g.dart';

/// UpdatePayrollAdjustmentDto
///
/// Properties:
/// * [paidDaysDelta] - Signed day fraction (max 2 decimals, non-zero) for PAID_DAYS
/// * [amount] - Amount in paise for EARNING/DEDUCTION
/// * [targetRunId] 
/// * [reason] 
@BuiltValue()
abstract class UpdatePayrollAdjustmentDto implements Built<UpdatePayrollAdjustmentDto, UpdatePayrollAdjustmentDtoBuilder> {
  /// Signed day fraction (max 2 decimals, non-zero) for PAID_DAYS
  @BuiltValueField(wireName: r'paid_days_delta')
  String? get paidDaysDelta;

  /// Amount in paise for EARNING/DEDUCTION
  @BuiltValueField(wireName: r'amount')
  num? get amount;

  @BuiltValueField(wireName: r'target_run_id')
  String? get targetRunId;

  @BuiltValueField(wireName: r'reason')
  String get reason;

  UpdatePayrollAdjustmentDto._();

  factory UpdatePayrollAdjustmentDto([void updates(UpdatePayrollAdjustmentDtoBuilder b)]) = _$UpdatePayrollAdjustmentDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(UpdatePayrollAdjustmentDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<UpdatePayrollAdjustmentDto> get serializer => _$UpdatePayrollAdjustmentDtoSerializer();
}

class _$UpdatePayrollAdjustmentDtoSerializer implements PrimitiveSerializer<UpdatePayrollAdjustmentDto> {
  @override
  final Iterable<Type> types = const [UpdatePayrollAdjustmentDto, _$UpdatePayrollAdjustmentDto];

  @override
  final String wireName = r'UpdatePayrollAdjustmentDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    UpdatePayrollAdjustmentDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.paidDaysDelta != null) {
      yield r'paid_days_delta';
      yield serializers.serialize(
        object.paidDaysDelta,
        specifiedType: const FullType(String),
      );
    }
    if (object.amount != null) {
      yield r'amount';
      yield serializers.serialize(
        object.amount,
        specifiedType: const FullType(num),
      );
    }
    if (object.targetRunId != null) {
      yield r'target_run_id';
      yield serializers.serialize(
        object.targetRunId,
        specifiedType: const FullType(String),
      );
    }
    yield r'reason';
    yield serializers.serialize(
      object.reason,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    UpdatePayrollAdjustmentDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required UpdatePayrollAdjustmentDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'paid_days_delta':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.paidDaysDelta = valueDes;
          break;
        case r'amount':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.amount = valueDes;
          break;
        case r'target_run_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.targetRunId = valueDes;
          break;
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
  UpdatePayrollAdjustmentDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = UpdatePayrollAdjustmentDtoBuilder();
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


