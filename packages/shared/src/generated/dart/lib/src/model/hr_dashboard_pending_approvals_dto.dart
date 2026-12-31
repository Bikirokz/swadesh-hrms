//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'hr_dashboard_pending_approvals_dto.g.dart';

/// HrDashboardPendingApprovalsDto
///
/// Properties:
/// * [total] 
/// * [byEntityType] 
/// * [byAgeingBand] 
@BuiltValue()
abstract class HrDashboardPendingApprovalsDto implements Built<HrDashboardPendingApprovalsDto, HrDashboardPendingApprovalsDtoBuilder> {
  @BuiltValueField(wireName: r'total')
  num get total;

  @BuiltValueField(wireName: r'byEntityType')
  BuiltMap<String, num> get byEntityType;

  @BuiltValueField(wireName: r'byAgeingBand')
  BuiltMap<String, num> get byAgeingBand;

  HrDashboardPendingApprovalsDto._();

  factory HrDashboardPendingApprovalsDto([void updates(HrDashboardPendingApprovalsDtoBuilder b)]) = _$HrDashboardPendingApprovalsDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(HrDashboardPendingApprovalsDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<HrDashboardPendingApprovalsDto> get serializer => _$HrDashboardPendingApprovalsDtoSerializer();
}

class _$HrDashboardPendingApprovalsDtoSerializer implements PrimitiveSerializer<HrDashboardPendingApprovalsDto> {
  @override
  final Iterable<Type> types = const [HrDashboardPendingApprovalsDto, _$HrDashboardPendingApprovalsDto];

  @override
  final String wireName = r'HrDashboardPendingApprovalsDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    HrDashboardPendingApprovalsDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'total';
    yield serializers.serialize(
      object.total,
      specifiedType: const FullType(num),
    );
    yield r'byEntityType';
    yield serializers.serialize(
      object.byEntityType,
      specifiedType: const FullType(BuiltMap, [FullType(String), FullType(num)]),
    );
    yield r'byAgeingBand';
    yield serializers.serialize(
      object.byAgeingBand,
      specifiedType: const FullType(BuiltMap, [FullType(String), FullType(num)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    HrDashboardPendingApprovalsDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required HrDashboardPendingApprovalsDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'total':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.total = valueDes;
          break;
        case r'byEntityType':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltMap, [FullType(String), FullType(num)]),
          ) as BuiltMap<String, num>;
          result.byEntityType.replace(valueDes);
          break;
        case r'byAgeingBand':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltMap, [FullType(String), FullType(num)]),
          ) as BuiltMap<String, num>;
          result.byAgeingBand.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  HrDashboardPendingApprovalsDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = HrDashboardPendingApprovalsDtoBuilder();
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


