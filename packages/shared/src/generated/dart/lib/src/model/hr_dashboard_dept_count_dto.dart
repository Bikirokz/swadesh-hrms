//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'hr_dashboard_dept_count_dto.g.dart';

/// HrDashboardDeptCountDto
///
/// Properties:
/// * [departmentId] 
/// * [departmentName] 
/// * [activeCount] 
@BuiltValue()
abstract class HrDashboardDeptCountDto implements Built<HrDashboardDeptCountDto, HrDashboardDeptCountDtoBuilder> {
  @BuiltValueField(wireName: r'departmentId')
  String? get departmentId;

  @BuiltValueField(wireName: r'departmentName')
  String get departmentName;

  @BuiltValueField(wireName: r'activeCount')
  num get activeCount;

  HrDashboardDeptCountDto._();

  factory HrDashboardDeptCountDto([void updates(HrDashboardDeptCountDtoBuilder b)]) = _$HrDashboardDeptCountDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(HrDashboardDeptCountDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<HrDashboardDeptCountDto> get serializer => _$HrDashboardDeptCountDtoSerializer();
}

class _$HrDashboardDeptCountDtoSerializer implements PrimitiveSerializer<HrDashboardDeptCountDto> {
  @override
  final Iterable<Type> types = const [HrDashboardDeptCountDto, _$HrDashboardDeptCountDto];

  @override
  final String wireName = r'HrDashboardDeptCountDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    HrDashboardDeptCountDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'departmentId';
    yield object.departmentId == null ? null : serializers.serialize(
      object.departmentId,
      specifiedType: const FullType.nullable(String),
    );
    yield r'departmentName';
    yield serializers.serialize(
      object.departmentName,
      specifiedType: const FullType(String),
    );
    yield r'activeCount';
    yield serializers.serialize(
      object.activeCount,
      specifiedType: const FullType(num),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    HrDashboardDeptCountDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required HrDashboardDeptCountDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'departmentId':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.departmentId = valueDes;
          break;
        case r'departmentName':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.departmentName = valueDes;
          break;
        case r'activeCount':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.activeCount = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  HrDashboardDeptCountDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = HrDashboardDeptCountDtoBuilder();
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


