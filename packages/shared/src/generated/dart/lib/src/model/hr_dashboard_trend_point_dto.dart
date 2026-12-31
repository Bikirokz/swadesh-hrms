//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'hr_dashboard_trend_point_dto.g.dart';

/// HrDashboardTrendPointDto
///
/// Properties:
/// * [month] 
/// * [attendancePct] 
@BuiltValue()
abstract class HrDashboardTrendPointDto implements Built<HrDashboardTrendPointDto, HrDashboardTrendPointDtoBuilder> {
  @BuiltValueField(wireName: r'month')
  String get month;

  @BuiltValueField(wireName: r'attendancePct')
  num get attendancePct;

  HrDashboardTrendPointDto._();

  factory HrDashboardTrendPointDto([void updates(HrDashboardTrendPointDtoBuilder b)]) = _$HrDashboardTrendPointDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(HrDashboardTrendPointDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<HrDashboardTrendPointDto> get serializer => _$HrDashboardTrendPointDtoSerializer();
}

class _$HrDashboardTrendPointDtoSerializer implements PrimitiveSerializer<HrDashboardTrendPointDto> {
  @override
  final Iterable<Type> types = const [HrDashboardTrendPointDto, _$HrDashboardTrendPointDto];

  @override
  final String wireName = r'HrDashboardTrendPointDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    HrDashboardTrendPointDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'month';
    yield serializers.serialize(
      object.month,
      specifiedType: const FullType(String),
    );
    yield r'attendancePct';
    yield serializers.serialize(
      object.attendancePct,
      specifiedType: const FullType(num),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    HrDashboardTrendPointDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required HrDashboardTrendPointDtoBuilder result,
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
        case r'attendancePct':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.attendancePct = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  HrDashboardTrendPointDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = HrDashboardTrendPointDtoBuilder();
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


