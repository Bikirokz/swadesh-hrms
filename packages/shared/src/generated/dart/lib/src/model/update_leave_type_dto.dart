//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'update_leave_type_dto.g.dart';

/// UpdateLeaveTypeDto
///
/// Properties:
/// * [name] 
/// * [annualQuota] 
/// * [accrualFrequency] 
/// * [isPaid] 
/// * [isQuotaLimited] 
/// * [carryForwardMax] 
/// * [allowHalfDay] 
/// * [requiresAttachmentAfterDays] 
@BuiltValue()
abstract class UpdateLeaveTypeDto implements Built<UpdateLeaveTypeDto, UpdateLeaveTypeDtoBuilder> {
  @BuiltValueField(wireName: r'name')
  String? get name;

  @BuiltValueField(wireName: r'annual_quota')
  num? get annualQuota;

  @BuiltValueField(wireName: r'accrual_frequency')
  UpdateLeaveTypeDtoAccrualFrequencyEnum? get accrualFrequency;
  // enum accrualFrequencyEnum {  ANNUAL,  MONTHLY,  };

  @BuiltValueField(wireName: r'is_paid')
  bool? get isPaid;

  @BuiltValueField(wireName: r'is_quota_limited')
  bool? get isQuotaLimited;

  @BuiltValueField(wireName: r'carry_forward_max')
  num? get carryForwardMax;

  @BuiltValueField(wireName: r'allow_half_day')
  bool? get allowHalfDay;

  @BuiltValueField(wireName: r'requires_attachment_after_days')
  num? get requiresAttachmentAfterDays;

  UpdateLeaveTypeDto._();

  factory UpdateLeaveTypeDto([void updates(UpdateLeaveTypeDtoBuilder b)]) = _$UpdateLeaveTypeDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(UpdateLeaveTypeDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<UpdateLeaveTypeDto> get serializer => _$UpdateLeaveTypeDtoSerializer();
}

class _$UpdateLeaveTypeDtoSerializer implements PrimitiveSerializer<UpdateLeaveTypeDto> {
  @override
  final Iterable<Type> types = const [UpdateLeaveTypeDto, _$UpdateLeaveTypeDto];

  @override
  final String wireName = r'UpdateLeaveTypeDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    UpdateLeaveTypeDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.name != null) {
      yield r'name';
      yield serializers.serialize(
        object.name,
        specifiedType: const FullType(String),
      );
    }
    if (object.annualQuota != null) {
      yield r'annual_quota';
      yield serializers.serialize(
        object.annualQuota,
        specifiedType: const FullType(num),
      );
    }
    if (object.accrualFrequency != null) {
      yield r'accrual_frequency';
      yield serializers.serialize(
        object.accrualFrequency,
        specifiedType: const FullType(UpdateLeaveTypeDtoAccrualFrequencyEnum),
      );
    }
    if (object.isPaid != null) {
      yield r'is_paid';
      yield serializers.serialize(
        object.isPaid,
        specifiedType: const FullType(bool),
      );
    }
    if (object.isQuotaLimited != null) {
      yield r'is_quota_limited';
      yield serializers.serialize(
        object.isQuotaLimited,
        specifiedType: const FullType(bool),
      );
    }
    if (object.carryForwardMax != null) {
      yield r'carry_forward_max';
      yield serializers.serialize(
        object.carryForwardMax,
        specifiedType: const FullType(num),
      );
    }
    if (object.allowHalfDay != null) {
      yield r'allow_half_day';
      yield serializers.serialize(
        object.allowHalfDay,
        specifiedType: const FullType(bool),
      );
    }
    if (object.requiresAttachmentAfterDays != null) {
      yield r'requires_attachment_after_days';
      yield serializers.serialize(
        object.requiresAttachmentAfterDays,
        specifiedType: const FullType.nullable(num),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    UpdateLeaveTypeDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required UpdateLeaveTypeDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.name = valueDes;
          break;
        case r'annual_quota':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.annualQuota = valueDes;
          break;
        case r'accrual_frequency':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(UpdateLeaveTypeDtoAccrualFrequencyEnum),
          ) as UpdateLeaveTypeDtoAccrualFrequencyEnum?;
          if (valueDes == null) continue;
          result.accrualFrequency = valueDes;
          break;
        case r'is_paid':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(bool),
          ) as bool?;
          if (valueDes == null) continue;
          result.isPaid = valueDes;
          break;
        case r'is_quota_limited':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(bool),
          ) as bool?;
          if (valueDes == null) continue;
          result.isQuotaLimited = valueDes;
          break;
        case r'carry_forward_max':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.carryForwardMax = valueDes;
          break;
        case r'allow_half_day':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(bool),
          ) as bool?;
          if (valueDes == null) continue;
          result.allowHalfDay = valueDes;
          break;
        case r'requires_attachment_after_days':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.requiresAttachmentAfterDays = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  UpdateLeaveTypeDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = UpdateLeaveTypeDtoBuilder();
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


class UpdateLeaveTypeDtoAccrualFrequencyEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'ANNUAL')
  static const UpdateLeaveTypeDtoAccrualFrequencyEnum ANNUAL = _$updateLeaveTypeDtoAccrualFrequencyEnum_ANNUAL;
  @BuiltValueEnumConst(wireName: r'MONTHLY')
  static const UpdateLeaveTypeDtoAccrualFrequencyEnum MONTHLY = _$updateLeaveTypeDtoAccrualFrequencyEnum_MONTHLY;

  static Serializer<UpdateLeaveTypeDtoAccrualFrequencyEnum> get serializer => _$updateLeaveTypeDtoAccrualFrequencyEnumSerializer;

  const UpdateLeaveTypeDtoAccrualFrequencyEnum._(String name): super(name);

  static BuiltSet<UpdateLeaveTypeDtoAccrualFrequencyEnum> get values => _$updateLeaveTypeDtoAccrualFrequencyEnumValues;
  static UpdateLeaveTypeDtoAccrualFrequencyEnum valueOf(String name) => _$updateLeaveTypeDtoAccrualFrequencyEnumValueOf(name);
}

