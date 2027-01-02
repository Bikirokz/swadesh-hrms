//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'hr_dashboard_payroll_summary_dto.g.dart';

/// HrDashboardPayrollSummaryDto
///
/// Properties:
/// * [runId] 
/// * [year] 
/// * [month] 
/// * [periodLabel] 
/// * [status] 
/// * [isProvisional] 
/// * [scope] 
/// * [currency] 
/// * [headcount] 
/// * [totalGrossPaise] - Integer paise
/// * [totalDeductionsPaise] - Integer paise
/// * [totalReimbursementsAddedPaise] - Integer paise
/// * [totalNetPayablePaise] - Integer paise
/// * [paidNetPaise] - Integer paise
/// * [unpaidNetPaise] - Integer paise
@BuiltValue()
abstract class HrDashboardPayrollSummaryDto implements Built<HrDashboardPayrollSummaryDto, HrDashboardPayrollSummaryDtoBuilder> {
  @BuiltValueField(wireName: r'runId')
  String get runId;

  @BuiltValueField(wireName: r'year')
  num get year;

  @BuiltValueField(wireName: r'month')
  num get month;

  @BuiltValueField(wireName: r'periodLabel')
  String get periodLabel;

  @BuiltValueField(wireName: r'status')
  HrDashboardPayrollSummaryDtoStatusEnum get status;
  // enum statusEnum {  DRAFT,  LOCKED,  PUBLISHED,  };

  @BuiltValueField(wireName: r'isProvisional')
  bool get isProvisional;

  @BuiltValueField(wireName: r'scope')
  HrDashboardPayrollSummaryDtoScopeEnum get scope;
  // enum scopeEnum {  AGGREGATES_ONLY,  FULL,  };

  @BuiltValueField(wireName: r'currency')
  String get currency;

  @BuiltValueField(wireName: r'headcount')
  num get headcount;

  /// Integer paise
  @BuiltValueField(wireName: r'totalGrossPaise')
  num get totalGrossPaise;

  /// Integer paise
  @BuiltValueField(wireName: r'totalDeductionsPaise')
  num get totalDeductionsPaise;

  /// Integer paise
  @BuiltValueField(wireName: r'totalReimbursementsAddedPaise')
  num get totalReimbursementsAddedPaise;

  /// Integer paise
  @BuiltValueField(wireName: r'totalNetPayablePaise')
  num get totalNetPayablePaise;

  /// Integer paise
  @BuiltValueField(wireName: r'paidNetPaise')
  num get paidNetPaise;

  /// Integer paise
  @BuiltValueField(wireName: r'unpaidNetPaise')
  num get unpaidNetPaise;

  HrDashboardPayrollSummaryDto._();

  factory HrDashboardPayrollSummaryDto([void updates(HrDashboardPayrollSummaryDtoBuilder b)]) = _$HrDashboardPayrollSummaryDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(HrDashboardPayrollSummaryDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<HrDashboardPayrollSummaryDto> get serializer => _$HrDashboardPayrollSummaryDtoSerializer();
}

class _$HrDashboardPayrollSummaryDtoSerializer implements PrimitiveSerializer<HrDashboardPayrollSummaryDto> {
  @override
  final Iterable<Type> types = const [HrDashboardPayrollSummaryDto, _$HrDashboardPayrollSummaryDto];

  @override
  final String wireName = r'HrDashboardPayrollSummaryDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    HrDashboardPayrollSummaryDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'runId';
    yield serializers.serialize(
      object.runId,
      specifiedType: const FullType(String),
    );
    yield r'year';
    yield serializers.serialize(
      object.year,
      specifiedType: const FullType(num),
    );
    yield r'month';
    yield serializers.serialize(
      object.month,
      specifiedType: const FullType(num),
    );
    yield r'periodLabel';
    yield serializers.serialize(
      object.periodLabel,
      specifiedType: const FullType(String),
    );
    yield r'status';
    yield serializers.serialize(
      object.status,
      specifiedType: const FullType(HrDashboardPayrollSummaryDtoStatusEnum),
    );
    yield r'isProvisional';
    yield serializers.serialize(
      object.isProvisional,
      specifiedType: const FullType(bool),
    );
    yield r'scope';
    yield serializers.serialize(
      object.scope,
      specifiedType: const FullType(HrDashboardPayrollSummaryDtoScopeEnum),
    );
    yield r'currency';
    yield serializers.serialize(
      object.currency,
      specifiedType: const FullType(String),
    );
    yield r'headcount';
    yield serializers.serialize(
      object.headcount,
      specifiedType: const FullType(num),
    );
    yield r'totalGrossPaise';
    yield serializers.serialize(
      object.totalGrossPaise,
      specifiedType: const FullType(num),
    );
    yield r'totalDeductionsPaise';
    yield serializers.serialize(
      object.totalDeductionsPaise,
      specifiedType: const FullType(num),
    );
    yield r'totalReimbursementsAddedPaise';
    yield serializers.serialize(
      object.totalReimbursementsAddedPaise,
      specifiedType: const FullType(num),
    );
    yield r'totalNetPayablePaise';
    yield serializers.serialize(
      object.totalNetPayablePaise,
      specifiedType: const FullType(num),
    );
    yield r'paidNetPaise';
    yield serializers.serialize(
      object.paidNetPaise,
      specifiedType: const FullType(num),
    );
    yield r'unpaidNetPaise';
    yield serializers.serialize(
      object.unpaidNetPaise,
      specifiedType: const FullType(num),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    HrDashboardPayrollSummaryDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required HrDashboardPayrollSummaryDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'runId':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.runId = valueDes;
          break;
        case r'year':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.year = valueDes;
          break;
        case r'month':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.month = valueDes;
          break;
        case r'periodLabel':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.periodLabel = valueDes;
          break;
        case r'status':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(HrDashboardPayrollSummaryDtoStatusEnum),
          ) as HrDashboardPayrollSummaryDtoStatusEnum;
          result.status = valueDes;
          break;
        case r'isProvisional':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(bool),
          ) as bool;
          result.isProvisional = valueDes;
          break;
        case r'scope':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(HrDashboardPayrollSummaryDtoScopeEnum),
          ) as HrDashboardPayrollSummaryDtoScopeEnum;
          result.scope = valueDes;
          break;
        case r'currency':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.currency = valueDes;
          break;
        case r'headcount':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.headcount = valueDes;
          break;
        case r'totalGrossPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.totalGrossPaise = valueDes;
          break;
        case r'totalDeductionsPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.totalDeductionsPaise = valueDes;
          break;
        case r'totalReimbursementsAddedPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.totalReimbursementsAddedPaise = valueDes;
          break;
        case r'totalNetPayablePaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.totalNetPayablePaise = valueDes;
          break;
        case r'paidNetPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.paidNetPaise = valueDes;
          break;
        case r'unpaidNetPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.unpaidNetPaise = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  HrDashboardPayrollSummaryDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = HrDashboardPayrollSummaryDtoBuilder();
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


class HrDashboardPayrollSummaryDtoStatusEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'DRAFT')
  static const HrDashboardPayrollSummaryDtoStatusEnum DRAFT = _$hrDashboardPayrollSummaryDtoStatusEnum_DRAFT;
  @BuiltValueEnumConst(wireName: r'LOCKED')
  static const HrDashboardPayrollSummaryDtoStatusEnum LOCKED = _$hrDashboardPayrollSummaryDtoStatusEnum_LOCKED;
  @BuiltValueEnumConst(wireName: r'PUBLISHED')
  static const HrDashboardPayrollSummaryDtoStatusEnum PUBLISHED = _$hrDashboardPayrollSummaryDtoStatusEnum_PUBLISHED;

  static Serializer<HrDashboardPayrollSummaryDtoStatusEnum> get serializer => _$hrDashboardPayrollSummaryDtoStatusEnumSerializer;

  const HrDashboardPayrollSummaryDtoStatusEnum._(String name): super(name);

  static BuiltSet<HrDashboardPayrollSummaryDtoStatusEnum> get values => _$hrDashboardPayrollSummaryDtoStatusEnumValues;
  static HrDashboardPayrollSummaryDtoStatusEnum valueOf(String name) => _$hrDashboardPayrollSummaryDtoStatusEnumValueOf(name);
}

class HrDashboardPayrollSummaryDtoScopeEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'AGGREGATES_ONLY')
  static const HrDashboardPayrollSummaryDtoScopeEnum AGGREGATES_ONLY = _$hrDashboardPayrollSummaryDtoScopeEnum_AGGREGATES_ONLY;
  @BuiltValueEnumConst(wireName: r'FULL')
  static const HrDashboardPayrollSummaryDtoScopeEnum FULL = _$hrDashboardPayrollSummaryDtoScopeEnum_FULL;

  static Serializer<HrDashboardPayrollSummaryDtoScopeEnum> get serializer => _$hrDashboardPayrollSummaryDtoScopeEnumSerializer;

  const HrDashboardPayrollSummaryDtoScopeEnum._(String name): super(name);

  static BuiltSet<HrDashboardPayrollSummaryDtoScopeEnum> get values => _$hrDashboardPayrollSummaryDtoScopeEnumValues;
  static HrDashboardPayrollSummaryDtoScopeEnum valueOf(String name) => _$hrDashboardPayrollSummaryDtoScopeEnumValueOf(name);
}

