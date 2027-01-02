//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'hr_dashboard_filters_dto.g.dart';

/// HrDashboardFiltersDto
///
/// Properties:
/// * [from] 
/// * [to] 
/// * [departmentId] 
@BuiltValue()
abstract class HrDashboardFiltersDto implements Built<HrDashboardFiltersDto, HrDashboardFiltersDtoBuilder> {
  @BuiltValueField(wireName: r'from')
  String get from;

  @BuiltValueField(wireName: r'to')
  String get to;

  @BuiltValueField(wireName: r'departmentId')
  String? get departmentId;

  HrDashboardFiltersDto._();

  factory HrDashboardFiltersDto([void updates(HrDashboardFiltersDtoBuilder b)]) = _$HrDashboardFiltersDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(HrDashboardFiltersDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<HrDashboardFiltersDto> get serializer => _$HrDashboardFiltersDtoSerializer();
}

class _$HrDashboardFiltersDtoSerializer implements PrimitiveSerializer<HrDashboardFiltersDto> {
  @override
  final Iterable<Type> types = const [HrDashboardFiltersDto, _$HrDashboardFiltersDto];

  @override
  final String wireName = r'HrDashboardFiltersDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    HrDashboardFiltersDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'from';
    yield serializers.serialize(
      object.from,
      specifiedType: const FullType(String),
    );
    yield r'to';
    yield serializers.serialize(
      object.to,
      specifiedType: const FullType(String),
    );
    yield r'departmentId';
    yield object.departmentId == null ? null : serializers.serialize(
      object.departmentId,
      specifiedType: const FullType.nullable(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    HrDashboardFiltersDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required HrDashboardFiltersDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'from':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.from = valueDes;
          break;
        case r'to':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.to = valueDes;
          break;
        case r'departmentId':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.departmentId = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  HrDashboardFiltersDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = HrDashboardFiltersDtoBuilder();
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


