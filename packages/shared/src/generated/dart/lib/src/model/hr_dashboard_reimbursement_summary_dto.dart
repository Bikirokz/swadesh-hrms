//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'hr_dashboard_reimbursement_summary_dto.g.dart';

/// HrDashboardReimbursementSummaryDto
///
/// Properties:
/// * [month] 
/// * [submittedCount] 
/// * [totalOriginalPaise] - Integer paise
/// * [approvedCount] 
/// * [totalApprovedPaise] - Integer paise
/// * [paidAmountPaise] - Integer paise
/// * [approvedUnpaidPaise] - Integer paise
/// * [awaitingApprovalPaise] - Integer paise
/// * [manualPaidPaise] - Integer paise
/// * [payrollPaidPaise] - Integer paise
/// * [payrollAttachedUnpaidPaise] - Integer paise
@BuiltValue()
abstract class HrDashboardReimbursementSummaryDto implements Built<HrDashboardReimbursementSummaryDto, HrDashboardReimbursementSummaryDtoBuilder> {
  @BuiltValueField(wireName: r'month')
  String get month;

  @BuiltValueField(wireName: r'submittedCount')
  num get submittedCount;

  /// Integer paise
  @BuiltValueField(wireName: r'totalOriginalPaise')
  num get totalOriginalPaise;

  @BuiltValueField(wireName: r'approvedCount')
  num get approvedCount;

  /// Integer paise
  @BuiltValueField(wireName: r'totalApprovedPaise')
  num get totalApprovedPaise;

  /// Integer paise
  @BuiltValueField(wireName: r'paidAmountPaise')
  num get paidAmountPaise;

  /// Integer paise
  @BuiltValueField(wireName: r'approvedUnpaidPaise')
  num get approvedUnpaidPaise;

  /// Integer paise
  @BuiltValueField(wireName: r'awaitingApprovalPaise')
  num get awaitingApprovalPaise;

  /// Integer paise
  @BuiltValueField(wireName: r'manualPaidPaise')
  num get manualPaidPaise;

  /// Integer paise
  @BuiltValueField(wireName: r'payrollPaidPaise')
  num get payrollPaidPaise;

  /// Integer paise
  @BuiltValueField(wireName: r'payrollAttachedUnpaidPaise')
  num get payrollAttachedUnpaidPaise;

  HrDashboardReimbursementSummaryDto._();

  factory HrDashboardReimbursementSummaryDto([void updates(HrDashboardReimbursementSummaryDtoBuilder b)]) = _$HrDashboardReimbursementSummaryDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(HrDashboardReimbursementSummaryDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<HrDashboardReimbursementSummaryDto> get serializer => _$HrDashboardReimbursementSummaryDtoSerializer();
}

class _$HrDashboardReimbursementSummaryDtoSerializer implements PrimitiveSerializer<HrDashboardReimbursementSummaryDto> {
  @override
  final Iterable<Type> types = const [HrDashboardReimbursementSummaryDto, _$HrDashboardReimbursementSummaryDto];

  @override
  final String wireName = r'HrDashboardReimbursementSummaryDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    HrDashboardReimbursementSummaryDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'month';
    yield serializers.serialize(
      object.month,
      specifiedType: const FullType(String),
    );
    yield r'submittedCount';
    yield serializers.serialize(
      object.submittedCount,
      specifiedType: const FullType(num),
    );
    yield r'totalOriginalPaise';
    yield serializers.serialize(
      object.totalOriginalPaise,
      specifiedType: const FullType(num),
    );
    yield r'approvedCount';
    yield serializers.serialize(
      object.approvedCount,
      specifiedType: const FullType(num),
    );
    yield r'totalApprovedPaise';
    yield serializers.serialize(
      object.totalApprovedPaise,
      specifiedType: const FullType(num),
    );
    yield r'paidAmountPaise';
    yield serializers.serialize(
      object.paidAmountPaise,
      specifiedType: const FullType(num),
    );
    yield r'approvedUnpaidPaise';
    yield serializers.serialize(
      object.approvedUnpaidPaise,
      specifiedType: const FullType(num),
    );
    yield r'awaitingApprovalPaise';
    yield serializers.serialize(
      object.awaitingApprovalPaise,
      specifiedType: const FullType(num),
    );
    yield r'manualPaidPaise';
    yield serializers.serialize(
      object.manualPaidPaise,
      specifiedType: const FullType(num),
    );
    yield r'payrollPaidPaise';
    yield serializers.serialize(
      object.payrollPaidPaise,
      specifiedType: const FullType(num),
    );
    yield r'payrollAttachedUnpaidPaise';
    yield serializers.serialize(
      object.payrollAttachedUnpaidPaise,
      specifiedType: const FullType(num),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    HrDashboardReimbursementSummaryDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required HrDashboardReimbursementSummaryDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'month':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.month = valueDes;
          break;
        case r'submittedCount':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.submittedCount = valueDes;
          break;
        case r'totalOriginalPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.totalOriginalPaise = valueDes;
          break;
        case r'approvedCount':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.approvedCount = valueDes;
          break;
        case r'totalApprovedPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.totalApprovedPaise = valueDes;
          break;
        case r'paidAmountPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.paidAmountPaise = valueDes;
          break;
        case r'approvedUnpaidPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.approvedUnpaidPaise = valueDes;
          break;
        case r'awaitingApprovalPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.awaitingApprovalPaise = valueDes;
          break;
        case r'manualPaidPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.manualPaidPaise = valueDes;
          break;
        case r'payrollPaidPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.payrollPaidPaise = valueDes;
          break;
        case r'payrollAttachedUnpaidPaise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.payrollAttachedUnpaidPaise = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  HrDashboardReimbursementSummaryDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = HrDashboardReimbursementSummaryDtoBuilder();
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


