//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:hrms_api_client/src/model/allowance_item_dto.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'create_salary_structure_dto.g.dart';

/// CreateSalaryStructureDto
///
/// Properties:
/// * [userId] 
/// * [effectiveFrom] 
/// * [basic] - Basic monthly pay in paise
/// * [hra] - HRA monthly pay in paise
/// * [otherAllowances] 
/// * [pfApplicable] 
/// * [esiApplicable] 
/// * [ptApplicable] 
/// * [pfMonthly] - HR-entered monthly PF in paise
/// * [esiMonthly] - HR-entered monthly ESI in paise
/// * [ptMonthly] - HR-entered monthly PT in paise
/// * [tdsMonthly] - HR-entered monthly TDS in paise
@BuiltValue()
abstract class CreateSalaryStructureDto implements Built<CreateSalaryStructureDto, CreateSalaryStructureDtoBuilder> {
  @BuiltValueField(wireName: r'user_id')
  String get userId;

  @BuiltValueField(wireName: r'effective_from')
  String get effectiveFrom;

  /// Basic monthly pay in paise
  @BuiltValueField(wireName: r'basic')
  num get basic;

  /// HRA monthly pay in paise
  @BuiltValueField(wireName: r'hra')
  num get hra;

  @BuiltValueField(wireName: r'other_allowances')
  BuiltList<AllowanceItemDto>? get otherAllowances;

  @BuiltValueField(wireName: r'pf_applicable')
  bool? get pfApplicable;

  @BuiltValueField(wireName: r'esi_applicable')
  bool? get esiApplicable;

  @BuiltValueField(wireName: r'pt_applicable')
  bool? get ptApplicable;

  /// HR-entered monthly PF in paise
  @BuiltValueField(wireName: r'pf_monthly')
  num? get pfMonthly;

  /// HR-entered monthly ESI in paise
  @BuiltValueField(wireName: r'esi_monthly')
  num? get esiMonthly;

  /// HR-entered monthly PT in paise
  @BuiltValueField(wireName: r'pt_monthly')
  num? get ptMonthly;

  /// HR-entered monthly TDS in paise
  @BuiltValueField(wireName: r'tds_monthly')
  num? get tdsMonthly;

  CreateSalaryStructureDto._();

  factory CreateSalaryStructureDto([void updates(CreateSalaryStructureDtoBuilder b)]) = _$CreateSalaryStructureDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CreateSalaryStructureDtoBuilder b) => b
      ..otherAllowances = ListBuilder()
      ..pfApplicable = false
      ..esiApplicable = false
      ..ptApplicable = false
      ..pfMonthly = 0
      ..esiMonthly = 0
      ..ptMonthly = 0
      ..tdsMonthly = 0;

  @BuiltValueSerializer(custom: true)
  static Serializer<CreateSalaryStructureDto> get serializer => _$CreateSalaryStructureDtoSerializer();
}

class _$CreateSalaryStructureDtoSerializer implements PrimitiveSerializer<CreateSalaryStructureDto> {
  @override
  final Iterable<Type> types = const [CreateSalaryStructureDto, _$CreateSalaryStructureDto];

  @override
  final String wireName = r'CreateSalaryStructureDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CreateSalaryStructureDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'user_id';
    yield serializers.serialize(
      object.userId,
      specifiedType: const FullType(String),
    );
    yield r'effective_from';
    yield serializers.serialize(
      object.effectiveFrom,
      specifiedType: const FullType(String),
    );
    yield r'basic';
    yield serializers.serialize(
      object.basic,
      specifiedType: const FullType(num),
    );
    yield r'hra';
    yield serializers.serialize(
      object.hra,
      specifiedType: const FullType(num),
    );
    if (object.otherAllowances != null) {
      yield r'other_allowances';
      yield serializers.serialize(
        object.otherAllowances,
        specifiedType: const FullType(BuiltList, [FullType(AllowanceItemDto)]),
      );
    }
    if (object.pfApplicable != null) {
      yield r'pf_applicable';
      yield serializers.serialize(
        object.pfApplicable,
        specifiedType: const FullType(bool),
      );
    }
    if (object.esiApplicable != null) {
      yield r'esi_applicable';
      yield serializers.serialize(
        object.esiApplicable,
        specifiedType: const FullType(bool),
      );
    }
    if (object.ptApplicable != null) {
      yield r'pt_applicable';
      yield serializers.serialize(
        object.ptApplicable,
        specifiedType: const FullType(bool),
      );
    }
    if (object.pfMonthly != null) {
      yield r'pf_monthly';
      yield serializers.serialize(
        object.pfMonthly,
        specifiedType: const FullType(num),
      );
    }
    if (object.esiMonthly != null) {
      yield r'esi_monthly';
      yield serializers.serialize(
        object.esiMonthly,
        specifiedType: const FullType(num),
      );
    }
    if (object.ptMonthly != null) {
      yield r'pt_monthly';
      yield serializers.serialize(
        object.ptMonthly,
        specifiedType: const FullType(num),
      );
    }
    if (object.tdsMonthly != null) {
      yield r'tds_monthly';
      yield serializers.serialize(
        object.tdsMonthly,
        specifiedType: const FullType(num),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    CreateSalaryStructureDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CreateSalaryStructureDtoBuilder result,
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
        case r'effective_from':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.effectiveFrom = valueDes;
          break;
        case r'basic':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.basic = valueDes;
          break;
        case r'hra':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.hra = valueDes;
          break;
        case r'other_allowances':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(BuiltList, [FullType(AllowanceItemDto)]),
          ) as BuiltList<AllowanceItemDto>?;
          if (valueDes == null) continue;
          result.otherAllowances.replace(valueDes);
          break;
        case r'pf_applicable':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(bool),
          ) as bool?;
          if (valueDes == null) continue;
          result.pfApplicable = valueDes;
          break;
        case r'esi_applicable':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(bool),
          ) as bool?;
          if (valueDes == null) continue;
          result.esiApplicable = valueDes;
          break;
        case r'pt_applicable':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(bool),
          ) as bool?;
          if (valueDes == null) continue;
          result.ptApplicable = valueDes;
          break;
        case r'pf_monthly':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.pfMonthly = valueDes;
          break;
        case r'esi_monthly':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.esiMonthly = valueDes;
          break;
        case r'pt_monthly':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.ptMonthly = valueDes;
          break;
        case r'tds_monthly':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.tdsMonthly = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  CreateSalaryStructureDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CreateSalaryStructureDtoBuilder();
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


