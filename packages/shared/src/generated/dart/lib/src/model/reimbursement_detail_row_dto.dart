//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'reimbursement_detail_row_dto.g.dart';

/// ReimbursementDetailRowDto
///
/// Properties:
/// * [claimNo] 
/// * [employeeCode] 
/// * [employeeName] 
/// * [departmentName] 
/// * [fromDate] 
/// * [toDate] 
/// * [itemCount] 
/// * [status] 
/// * [paymentRoute] 
/// * [originalPaise] - Integer paise
/// * [approvedPaise] - Integer paise
/// * [paidPaise] - Integer paise
/// * [originalInr] 
/// * [approvedInr] 
/// * [paidInr] 
/// * [paidAt] 
/// * [paymentRef] 
@BuiltValue()
abstract class ReimbursementDetailRowDto implements Built<ReimbursementDetailRowDto, ReimbursementDetailRowDtoBuilder> {
  @BuiltValueField(wireName: r'claimNo')
  String get claimNo;

  @BuiltValueField(wireName: r'employeeCode')
  String get employeeCode;

  @BuiltValueField(wireName: r'employeeName')
  String get employeeName;

  @BuiltValueField(wireName: r'departmentName')
  String get departmentName;

  @BuiltValueField(wireName: r'fromDate')
  String get fromDate;

  @BuiltValueField(wireName: r'toDate')
  String get toDate;

  @BuiltValueField(wireName: r'itemCount')
  num get itemCount;

  @BuiltValueField(wireName: r'status')
  ReimbursementDetailRowDtoStatusEnum get status;
  // enum statusEnum {  DRAFT,  SUBMITTED,  MANAGER_APPROVED,  APPROVED,  REJECTED,  PAID,  CANCELLED,  };

  @BuiltValueField(wireName: r'paymentRoute')
  ReimbursementDetailRowDtoPaymentRouteEnum get paymentRoute;
  // enum paymentRouteEnum {  unpaid,  manual,  payroll,  };

  /// Integer paise
  @BuiltValueField(wireName: r'originalPaise')
  num get originalPaise;

  /// Integer paise
  @BuiltValueField(wireName: r'approvedPaise')
  num get approvedPaise;

  /// Integer paise
  @BuiltValueField(wireName: r'paidPaise')
  num get paidPaise;

  @BuiltValueField(wireName: r'originalInr')
  String get originalInr;

  @BuiltValueField(wireName: r'approvedInr')
  String get approvedInr;

  @BuiltValueField(wireName: r'paidInr')
  String get paidInr;

  @BuiltValueField(wireName: r'paidAt')
  String get paidAt;

  @BuiltValueField(wireName: r'paymentRef')
  String get paymentRef;

  ReimbursementDetailRowDto._();

  factory ReimbursementDetailRowDto([void updates(ReimbursementDetailRowDtoBuilder b)]) = _$ReimbursementDetailRowDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(ReimbursementDetailRowDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<ReimbursementDetailRowDto> get serializer => _$ReimbursementDetailRowDtoSerializer();
}

class _$ReimbursementDetailRowDtoSerializer implements PrimitiveSerializer<ReimbursementDetailRowDto> {
  @override
  final Iterable<Type> types = const [ReimbursementDetailRowDto, _$ReimbursementDetailRowDto];

  @override
  final String wireName = r'ReimbursementDetailRowDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    ReimbursementDetailRowDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'claimNo';
    yield serializers.serialize(
      object.claimNo,
      specifiedType: const FullType(String),
    );
    yield r'employeeCode';
    yield serializers.serialize(
      object.employeeCode,
      specifiedType: const FullType(String),
    );
    yield r'employeeName';
    yield serializers.serialize(
      object.employeeName,
      specifiedType: const FullType(String),
    );
    yield r'departmentName';
    yield serializers.serialize(
      object.departmentName,
      specifiedType: const FullType(String),
    );
    yield r'fromDate';
    yield serializers.serialize(
      object.fromDate,
      specifiedType: const FullType(String),
    );
    yield r'toDate';
    yield serializers.serialize(
      object.toDate,
      specifiedType: const FullType(String),
    );
    yield r'itemCount';
    yield serializers.serialize(
      object.itemCount,
      specifiedType: const FullType(num),
    );
    yield r'status';
    yield serializers.serialize(
      object.status,
      specifiedType: const FullType(ReimbursementDetailRowDtoStatusEnum),
    );
    yield r'paymentRoute';
    yield serializers.serialize(
      object.paymentRoute,
      specifiedType: const FullType(ReimbursementDetailRowDtoPaymentRouteEnum),
    );
    yield r'originalPaise';
    yield serializers.serialize(
      object.originalPaise,
      specifiedType: const FullType(num),
    );
    yield r'approvedPaise';
    yield serializers.serialize(
      object.approvedPaise,
      specifiedType: const FullType(num),
    );
    yield r'paidPaise';
    yield serializers.serialize(
      object.paidPaise,
      specifiedType: const FullType(num),
    );
    yield r'originalInr';
    yield serializers.serialize(
      object.originalInr,
      specifiedType: const FullType(String),
    );
    yield r'approvedInr';
    yield serializers.serialize(
      object.approvedInr,
      specifiedType: const FullType(String),
    );
    yield r'paidInr';
    yield serializers.serialize(
      object.paidInr,
      specifiedType: const FullType(String),
    );
    yield r'paidAt';
    yield serializers.serialize(
      object.paidAt,
      specifiedType: const FullType(String),
    );
    yield r'paymentRef';
    yield serializers.serialize(
      object.paymentRef,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    ReimbursementDetailRowDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required ReimbursementDetailRowDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'claimNo':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.claimNo = valueDes;
          break;
        case r'employeeCode':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.employeeCode = valueDes;
          break;
        case r'employeeName':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.employeeName = valueDes;
          break;
        case r'departmentName':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.departmentName = valueDes;
          break;
        case r'fromDate':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.fromDate = valueDes;
          break;
        case r'toDate':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.toDate = valueDes;
          break;
        case r'itemCount':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.itemCount = valueDes;
          break;
        case r'status':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(ReimbursementDetailRowDtoStatusEnum),
          ) as ReimbursementDetailRowDtoStatusEnum;
          result.status = valueDes;
          break;
        case r'paymentRoute':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(ReimbursementDetailRowDtoPaymentRouteEnum),
          ) as ReimbursementDetailRowDtoPaymentRouteEnum;
          result.paymentRoute = valueDes;
          break;
        case r'originalPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.originalPaise = valueDes;
          break;
        case r'approvedPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.approvedPaise = valueDes;
          break;
        case r'paidPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.paidPaise = valueDes;
          break;
        case r'originalInr':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.originalInr = valueDes;
          break;
        case r'approvedInr':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.approvedInr = valueDes;
          break;
        case r'paidInr':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.paidInr = valueDes;
          break;
        case r'paidAt':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.paidAt = valueDes;
          break;
        case r'paymentRef':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.paymentRef = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  ReimbursementDetailRowDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = ReimbursementDetailRowDtoBuilder();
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


class ReimbursementDetailRowDtoStatusEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'DRAFT')
  static const ReimbursementDetailRowDtoStatusEnum DRAFT = _$reimbursementDetailRowDtoStatusEnum_DRAFT;
  @BuiltValueEnumConst(wireName: r'SUBMITTED')
  static const ReimbursementDetailRowDtoStatusEnum SUBMITTED = _$reimbursementDetailRowDtoStatusEnum_SUBMITTED;
  @BuiltValueEnumConst(wireName: r'MANAGER_APPROVED')
  static const ReimbursementDetailRowDtoStatusEnum MANAGER_APPROVED = _$reimbursementDetailRowDtoStatusEnum_MANAGER_APPROVED;
  @BuiltValueEnumConst(wireName: r'APPROVED')
  static const ReimbursementDetailRowDtoStatusEnum APPROVED = _$reimbursementDetailRowDtoStatusEnum_APPROVED;
  @BuiltValueEnumConst(wireName: r'REJECTED')
  static const ReimbursementDetailRowDtoStatusEnum REJECTED = _$reimbursementDetailRowDtoStatusEnum_REJECTED;
  @BuiltValueEnumConst(wireName: r'PAID')
  static const ReimbursementDetailRowDtoStatusEnum PAID = _$reimbursementDetailRowDtoStatusEnum_PAID;
  @BuiltValueEnumConst(wireName: r'CANCELLED')
  static const ReimbursementDetailRowDtoStatusEnum CANCELLED = _$reimbursementDetailRowDtoStatusEnum_CANCELLED;

  static Serializer<ReimbursementDetailRowDtoStatusEnum> get serializer => _$reimbursementDetailRowDtoStatusEnumSerializer;

  const ReimbursementDetailRowDtoStatusEnum._(String name): super(name);

  static BuiltSet<ReimbursementDetailRowDtoStatusEnum> get values => _$reimbursementDetailRowDtoStatusEnumValues;
  static ReimbursementDetailRowDtoStatusEnum valueOf(String name) => _$reimbursementDetailRowDtoStatusEnumValueOf(name);
}

class ReimbursementDetailRowDtoPaymentRouteEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'unpaid')
  static const ReimbursementDetailRowDtoPaymentRouteEnum unpaid = _$reimbursementDetailRowDtoPaymentRouteEnum_unpaid;
  @BuiltValueEnumConst(wireName: r'manual')
  static const ReimbursementDetailRowDtoPaymentRouteEnum manual = _$reimbursementDetailRowDtoPaymentRouteEnum_manual;
  @BuiltValueEnumConst(wireName: r'payroll')
  static const ReimbursementDetailRowDtoPaymentRouteEnum payroll = _$reimbursementDetailRowDtoPaymentRouteEnum_payroll;

  static Serializer<ReimbursementDetailRowDtoPaymentRouteEnum> get serializer => _$reimbursementDetailRowDtoPaymentRouteEnumSerializer;

  const ReimbursementDetailRowDtoPaymentRouteEnum._(String name): super(name);

  static BuiltSet<ReimbursementDetailRowDtoPaymentRouteEnum> get values => _$reimbursementDetailRowDtoPaymentRouteEnumValues;
  static ReimbursementDetailRowDtoPaymentRouteEnum valueOf(String name) => _$reimbursementDetailRowDtoPaymentRouteEnumValueOf(name);
}

