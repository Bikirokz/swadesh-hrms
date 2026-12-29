//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'create_payroll_adjustment_dto.g.dart';

/// CreatePayrollAdjustmentDto
///
/// Properties:
/// * [userId] 
/// * [sourceRunId] - Locked source run for post-lock carry-forward
/// * [targetRunId] - Target DRAFT run
/// * [kind] 
/// * [amount] - Signed amount in paise (positive) for EARNING/DEDUCTION. Ignored/forbidden for PAID_DAYS.
/// * [paidDaysDelta] - Signed day fraction (max 2 decimals, non-zero) required for PAID_DAYS
/// * [reason] 
@BuiltValue()
abstract class CreatePayrollAdjustmentDto implements Built<CreatePayrollAdjustmentDto, CreatePayrollAdjustmentDtoBuilder> {
  @BuiltValueField(wireName: r'user_id')
  String get userId;

  /// Locked source run for post-lock carry-forward
  @BuiltValueField(wireName: r'source_run_id')
  String? get sourceRunId;

  /// Target DRAFT run
  @BuiltValueField(wireName: r'target_run_id')
  String? get targetRunId;

  @BuiltValueField(wireName: r'kind')
  CreatePayrollAdjustmentDtoKindEnum get kind;
  // enum kindEnum {  EARNING,  DEDUCTION,  PAID_DAYS,  };

  /// Signed amount in paise (positive) for EARNING/DEDUCTION. Ignored/forbidden for PAID_DAYS.
  @BuiltValueField(wireName: r'amount')
  num? get amount;

  /// Signed day fraction (max 2 decimals, non-zero) required for PAID_DAYS
  @BuiltValueField(wireName: r'paid_days_delta')
  String? get paidDaysDelta;

  @BuiltValueField(wireName: r'reason')
  String get reason;

  CreatePayrollAdjustmentDto._();

  factory CreatePayrollAdjustmentDto([void updates(CreatePayrollAdjustmentDtoBuilder b)]) = _$CreatePayrollAdjustmentDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CreatePayrollAdjustmentDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<CreatePayrollAdjustmentDto> get serializer => _$CreatePayrollAdjustmentDtoSerializer();
}

class _$CreatePayrollAdjustmentDtoSerializer implements PrimitiveSerializer<CreatePayrollAdjustmentDto> {
  @override
  final Iterable<Type> types = const [CreatePayrollAdjustmentDto, _$CreatePayrollAdjustmentDto];

  @override
  final String wireName = r'CreatePayrollAdjustmentDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CreatePayrollAdjustmentDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'user_id';
    yield serializers.serialize(
      object.userId,
      specifiedType: const FullType(String),
    );
    if (object.sourceRunId != null) {
      yield r'source_run_id';
      yield serializers.serialize(
        object.sourceRunId,
        specifiedType: const FullType(String),
      );
    }
    if (object.targetRunId != null) {
      yield r'target_run_id';
      yield serializers.serialize(
        object.targetRunId,
        specifiedType: const FullType(String),
      );
    }
    yield r'kind';
    yield serializers.serialize(
      object.kind,
      specifiedType: const FullType(CreatePayrollAdjustmentDtoKindEnum),
    );
    if (object.amount != null) {
      yield r'amount';
      yield serializers.serialize(
        object.amount,
        specifiedType: const FullType(num),
      );
    }
    if (object.paidDaysDelta != null) {
      yield r'paid_days_delta';
      yield serializers.serialize(
        object.paidDaysDelta,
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
    CreatePayrollAdjustmentDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CreatePayrollAdjustmentDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'user_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.userId = valueDes;
          break;
        case r'source_run_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.sourceRunId = valueDes;
          break;
        case r'target_run_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.targetRunId = valueDes;
          break;
        case r'kind':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(CreatePayrollAdjustmentDtoKindEnum),
          ) as CreatePayrollAdjustmentDtoKindEnum;
          result.kind = valueDes;
          break;
        case r'amount':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.amount = valueDes;
          break;
        case r'paid_days_delta':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.paidDaysDelta = valueDes;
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
  CreatePayrollAdjustmentDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CreatePayrollAdjustmentDtoBuilder();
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


class CreatePayrollAdjustmentDtoKindEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'EARNING')
  static const CreatePayrollAdjustmentDtoKindEnum EARNING = _$createPayrollAdjustmentDtoKindEnum_EARNING;
  @BuiltValueEnumConst(wireName: r'DEDUCTION')
  static const CreatePayrollAdjustmentDtoKindEnum DEDUCTION = _$createPayrollAdjustmentDtoKindEnum_DEDUCTION;
  @BuiltValueEnumConst(wireName: r'PAID_DAYS')
  static const CreatePayrollAdjustmentDtoKindEnum PAID_DAYS = _$createPayrollAdjustmentDtoKindEnum_PAID_DAYS;

  static Serializer<CreatePayrollAdjustmentDtoKindEnum> get serializer => _$createPayrollAdjustmentDtoKindEnumSerializer;

  const CreatePayrollAdjustmentDtoKindEnum._(String name): super(name);

  static BuiltSet<CreatePayrollAdjustmentDtoKindEnum> get values => _$createPayrollAdjustmentDtoKindEnumValues;
  static CreatePayrollAdjustmentDtoKindEnum valueOf(String name) => _$createPayrollAdjustmentDtoKindEnumValueOf(name);
}

