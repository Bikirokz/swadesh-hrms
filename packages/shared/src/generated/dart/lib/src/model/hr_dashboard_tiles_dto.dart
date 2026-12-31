//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:hrms_api_client/src/model/hr_dashboard_payroll_summary_dto.dart';
import 'package:built_collection/built_collection.dart';
import 'package:hrms_api_client/src/model/hr_dashboard_dept_count_dto.dart';
import 'package:hrms_api_client/src/model/hr_dashboard_trend_point_dto.dart';
import 'package:hrms_api_client/src/model/hr_dashboard_reimbursement_summary_dto.dart';
import 'package:hrms_api_client/src/model/hr_dashboard_pending_approvals_dto.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'hr_dashboard_tiles_dto.g.dart';

/// HrDashboardTilesDto
///
/// Properties:
/// * [totalEmployees] 
/// * [activeEmployees] 
/// * [inactiveEmployees] 
/// * [todayPresent] 
/// * [todayAbsent] 
/// * [todayAbsentLabel] 
/// * [employeesOnLeaveToday] 
/// * [notWorkingToday] 
/// * [employedActiveToday] 
/// * [isTodayProvisional] 
/// * [attendancePct] 
/// * [departmentDistribution] 
/// * [monthlyAttendanceTrend] 
/// * [pendingApprovals] 
/// * [monthlyPayrollSummary] 
/// * [monthlyReimbursementSummary] 
@BuiltValue()
abstract class HrDashboardTilesDto implements Built<HrDashboardTilesDto, HrDashboardTilesDtoBuilder> {
  @BuiltValueField(wireName: r'totalEmployees')
  num get totalEmployees;

  @BuiltValueField(wireName: r'activeEmployees')
  num get activeEmployees;

  @BuiltValueField(wireName: r'inactiveEmployees')
  num get inactiveEmployees;

  @BuiltValueField(wireName: r'todayPresent')
  num get todayPresent;

  @BuiltValueField(wireName: r'todayAbsent')
  num get todayAbsent;

  @BuiltValueField(wireName: r'todayAbsentLabel')
  String get todayAbsentLabel;

  @BuiltValueField(wireName: r'employeesOnLeaveToday')
  num get employeesOnLeaveToday;

  @BuiltValueField(wireName: r'notWorkingToday')
  num get notWorkingToday;

  @BuiltValueField(wireName: r'employedActiveToday')
  num get employedActiveToday;

  @BuiltValueField(wireName: r'isTodayProvisional')
  bool get isTodayProvisional;

  @BuiltValueField(wireName: r'attendancePct')
  num get attendancePct;

  @BuiltValueField(wireName: r'departmentDistribution')
  BuiltList<HrDashboardDeptCountDto> get departmentDistribution;

  @BuiltValueField(wireName: r'monthlyAttendanceTrend')
  BuiltList<HrDashboardTrendPointDto> get monthlyAttendanceTrend;

  @BuiltValueField(wireName: r'pendingApprovals')
  HrDashboardPendingApprovalsDto get pendingApprovals;

  @BuiltValueField(wireName: r'monthlyPayrollSummary')
  HrDashboardPayrollSummaryDto? get monthlyPayrollSummary;

  @BuiltValueField(wireName: r'monthlyReimbursementSummary')
  HrDashboardReimbursementSummaryDto get monthlyReimbursementSummary;

  HrDashboardTilesDto._();

  factory HrDashboardTilesDto([void updates(HrDashboardTilesDtoBuilder b)]) = _$HrDashboardTilesDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(HrDashboardTilesDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<HrDashboardTilesDto> get serializer => _$HrDashboardTilesDtoSerializer();
}

class _$HrDashboardTilesDtoSerializer implements PrimitiveSerializer<HrDashboardTilesDto> {
  @override
  final Iterable<Type> types = const [HrDashboardTilesDto, _$HrDashboardTilesDto];

  @override
  final String wireName = r'HrDashboardTilesDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    HrDashboardTilesDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'totalEmployees';
    yield serializers.serialize(
      object.totalEmployees,
      specifiedType: const FullType(num),
    );
    yield r'activeEmployees';
    yield serializers.serialize(
      object.activeEmployees,
      specifiedType: const FullType(num),
    );
    yield r'inactiveEmployees';
    yield serializers.serialize(
      object.inactiveEmployees,
      specifiedType: const FullType(num),
    );
    yield r'todayPresent';
    yield serializers.serialize(
      object.todayPresent,
      specifiedType: const FullType(num),
    );
    yield r'todayAbsent';
    yield serializers.serialize(
      object.todayAbsent,
      specifiedType: const FullType(num),
    );
    yield r'todayAbsentLabel';
    yield serializers.serialize(
      object.todayAbsentLabel,
      specifiedType: const FullType(String),
    );
    yield r'employeesOnLeaveToday';
    yield serializers.serialize(
      object.employeesOnLeaveToday,
      specifiedType: const FullType(num),
    );
    yield r'notWorkingToday';
    yield serializers.serialize(
      object.notWorkingToday,
      specifiedType: const FullType(num),
    );
    yield r'employedActiveToday';
    yield serializers.serialize(
      object.employedActiveToday,
      specifiedType: const FullType(num),
    );
    yield r'isTodayProvisional';
    yield serializers.serialize(
      object.isTodayProvisional,
      specifiedType: const FullType(bool),
    );
    yield r'attendancePct';
    yield serializers.serialize(
      object.attendancePct,
      specifiedType: const FullType(num),
    );
    yield r'departmentDistribution';
    yield serializers.serialize(
      object.departmentDistribution,
      specifiedType: const FullType(BuiltList, [FullType(HrDashboardDeptCountDto)]),
    );
    yield r'monthlyAttendanceTrend';
    yield serializers.serialize(
      object.monthlyAttendanceTrend,
      specifiedType: const FullType(BuiltList, [FullType(HrDashboardTrendPointDto)]),
    );
    yield r'pendingApprovals';
    yield serializers.serialize(
      object.pendingApprovals,
      specifiedType: const FullType(HrDashboardPendingApprovalsDto),
    );
    if (object.monthlyPayrollSummary != null) {
      yield r'monthlyPayrollSummary';
      yield serializers.serialize(
        object.monthlyPayrollSummary,
        specifiedType: const FullType.nullable(HrDashboardPayrollSummaryDto),
      );
    }
    yield r'monthlyReimbursementSummary';
    yield serializers.serialize(
      object.monthlyReimbursementSummary,
      specifiedType: const FullType(HrDashboardReimbursementSummaryDto),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    HrDashboardTilesDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required HrDashboardTilesDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'totalEmployees':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.totalEmployees = valueDes;
          break;
        case r'activeEmployees':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.activeEmployees = valueDes;
          break;
        case r'inactiveEmployees':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.inactiveEmployees = valueDes;
          break;
        case r'todayPresent':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.todayPresent = valueDes;
          break;
        case r'todayAbsent':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.todayAbsent = valueDes;
          break;
        case r'todayAbsentLabel':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.todayAbsentLabel = valueDes;
          break;
        case r'employeesOnLeaveToday':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.employeesOnLeaveToday = valueDes;
          break;
        case r'notWorkingToday':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.notWorkingToday = valueDes;
          break;
        case r'employedActiveToday':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.employedActiveToday = valueDes;
          break;
        case r'isTodayProvisional':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(bool),
          ) as bool;
          result.isTodayProvisional = valueDes;
          break;
        case r'attendancePct':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.attendancePct = valueDes;
          break;
        case r'departmentDistribution':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(HrDashboardDeptCountDto)]),
          ) as BuiltList<HrDashboardDeptCountDto>;
          result.departmentDistribution.replace(valueDes);
          break;
        case r'monthlyAttendanceTrend':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(HrDashboardTrendPointDto)]),
          ) as BuiltList<HrDashboardTrendPointDto>;
          result.monthlyAttendanceTrend.replace(valueDes);
          break;
        case r'pendingApprovals':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(HrDashboardPendingApprovalsDto),
          ) as HrDashboardPendingApprovalsDto;
          result.pendingApprovals.replace(valueDes);
          break;
        case r'monthlyPayrollSummary':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(HrDashboardPayrollSummaryDto),
          ) as HrDashboardPayrollSummaryDto?;
          if (valueDes == null) continue;
          result.monthlyPayrollSummary.replace(valueDes);
          break;
        case r'monthlyReimbursementSummary':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(HrDashboardReimbursementSummaryDto),
          ) as HrDashboardReimbursementSummaryDto;
          result.monthlyReimbursementSummary.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  HrDashboardTilesDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = HrDashboardTilesDtoBuilder();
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


