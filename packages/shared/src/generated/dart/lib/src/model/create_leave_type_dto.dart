//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'create_leave_type_dto.g.dart';

/// CreateLeaveTypeDto
///
/// Properties:
/// * [code] 
/// * [name] 
/// * [annualQuota] 
/// * [accrualFrequency] 
/// * [isPaid] 
/// * [isQuotaLimited] 
/// * [carryForwardMax] 
/// * [allowHalfDay] 
/// * [requiresAttachmentAfterDays] 
@BuiltValue()
abstract class CreateLeaveTypeDto implements Built<CreateLeaveTypeDto, CreateLeaveTypeDtoBuilder> {
  @BuiltValueField(wireName: r'code')
  String get code;

  @BuiltValueField(wireName: r'name')
  String get name;

  @BuiltValueField(wireName: r'annual_quota')
  num get annualQuota;

  @BuiltValueField(wireName: r'accrual_frequency')
  CreateLeaveTypeDtoAccrualFrequencyEnum get accrualFrequency;
  // enum accrualFrequencyEnum {  ANNUAL,  MONTHLY,  };

  @BuiltValueField(wireName: r'is_paid')
  bool get isPaid;

  @BuiltValueField(wireName: r'is_quota_limited')
  bool get isQuotaLimited;

  @BuiltValueField(wireName: r'carry_forward_max')
  num? get carryForwardMax;

  @BuiltValueField(wireName: r'allow_half_day')
  bool? get allowHalfDay;

  @BuiltValueField(wireName: r'requires_attachment_after_days')
  num? get requiresAttachmentAfterDays;

  CreateLeaveTypeDto._();

  factory CreateLeaveTypeDto([void updates(CreateLeaveTypeDtoBuilder b)]) = _$CreateLeaveTypeDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CreateLeaveTypeDtoBuilder b) => b
      ..isPaid = true
      ..isQuotaLimited = true
      ..carryForwardMax = 0
      ..allowHalfDay = true;

  @BuiltValueSerializer(custom: true)
  static Serializer<CreateLeaveTypeDto> get serializer => _$CreateLeaveTypeDtoSerializer();
}

class _$CreateLeaveTypeDtoSerializer implements PrimitiveSerializer<CreateLeaveTypeDto> {
  @override
  final Iterable<Type> types = const [CreateLeaveTypeDto, _$CreateLeaveTypeDto];

  @override
  final String wireName = r'CreateLeaveTypeDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CreateLeaveTypeDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'code';
    yield serializers.serialize(
      object.code,
      specifiedType: const FullType(String),
    );
    yield r'name';
    yield serializers.serialize(
      object.name,
      specifiedType: const FullType(String),
    );
    yield r'annual_quota';
    yield serializers.serialize(
      object.annualQuota,
      specifiedType: const FullType(num),
    );
    yield r'accrual_frequency';
    yield serializers.serialize(
      object.accrualFrequency,
      specifiedType: const FullType(CreateLeaveTypeDtoAccrualFrequencyEnum),
    );
    yield r'is_paid';
    yield serializers.serialize(
      object.isPaid,
      specifiedType: const FullType(bool),
    );
    yield r'is_quota_limited';
    yield serializers.serialize(
      object.isQuotaLimited,
      specifiedType: const FullType(bool),
    );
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
    CreateLeaveTypeDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CreateLeaveTypeDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'code':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.code = valueDes;
          break;
        case r'name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.name = valueDes;
          break;
        case r'annual_quota':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.annualQuota = valueDes;
          break;
        case r'accrual_frequency':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(CreateLeaveTypeDtoAccrualFrequencyEnum),
          ) as CreateLeaveTypeDtoAccrualFrequencyEnum;
          result.accrualFrequency = valueDes;
          break;
        case r'is_paid':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(bool),
          ) as bool;
          result.isPaid = valueDes;
          break;
        case r'is_quota_limited':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(bool),
          ) as bool;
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
  CreateLeaveTypeDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CreateLeaveTypeDtoBuilder();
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


class CreateLeaveTypeDtoAccrualFrequencyEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'ANNUAL')
  static const CreateLeaveTypeDtoAccrualFrequencyEnum ANNUAL = _$createLeaveTypeDtoAccrualFrequencyEnum_ANNUAL;
  @BuiltValueEnumConst(wireName: r'MONTHLY')
  static const CreateLeaveTypeDtoAccrualFrequencyEnum MONTHLY = _$createLeaveTypeDtoAccrualFrequencyEnum_MONTHLY;

  static Serializer<CreateLeaveTypeDtoAccrualFrequencyEnum> get serializer => _$createLeaveTypeDtoAccrualFrequencyEnumSerializer;

  const CreateLeaveTypeDtoAccrualFrequencyEnum._(String name): super(name);

  static BuiltSet<CreateLeaveTypeDtoAccrualFrequencyEnum> get values => _$createLeaveTypeDtoAccrualFrequencyEnumValues;
  static CreateLeaveTypeDtoAccrualFrequencyEnum valueOf(String name) => _$createLeaveTypeDtoAccrualFrequencyEnumValueOf(name);
}

