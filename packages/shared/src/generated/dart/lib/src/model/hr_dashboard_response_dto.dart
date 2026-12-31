//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:hrms_api_client/src/model/hr_dashboard_filters_dto.dart';
import 'package:hrms_api_client/src/model/hr_dashboard_tiles_dto.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'hr_dashboard_response_dto.g.dart';

/// HrDashboardResponseDto
///
/// Properties:
/// * [filters] 
/// * [asOf] 
/// * [computedAt] 
/// * [currency] 
/// * [tiles] 
@BuiltValue()
abstract class HrDashboardResponseDto implements Built<HrDashboardResponseDto, HrDashboardResponseDtoBuilder> {
  @BuiltValueField(wireName: r'filters')
  HrDashboardFiltersDto get filters;

  @BuiltValueField(wireName: r'asOf')
  String get asOf;

  @BuiltValueField(wireName: r'computedAt')
  DateTime get computedAt;

  @BuiltValueField(wireName: r'currency')
  String get currency;

  @BuiltValueField(wireName: r'tiles')
  HrDashboardTilesDto get tiles;

  HrDashboardResponseDto._();

  factory HrDashboardResponseDto([void updates(HrDashboardResponseDtoBuilder b)]) = _$HrDashboardResponseDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(HrDashboardResponseDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<HrDashboardResponseDto> get serializer => _$HrDashboardResponseDtoSerializer();
}

class _$HrDashboardResponseDtoSerializer implements PrimitiveSerializer<HrDashboardResponseDto> {
  @override
  final Iterable<Type> types = const [HrDashboardResponseDto, _$HrDashboardResponseDto];

  @override
  final String wireName = r'HrDashboardResponseDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    HrDashboardResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'filters';
    yield serializers.serialize(
      object.filters,
      specifiedType: const FullType(HrDashboardFiltersDto),
    );
    yield r'asOf';
    yield serializers.serialize(
      object.asOf,
      specifiedType: const FullType(String),
    );
    yield r'computedAt';
    yield serializers.serialize(
      object.computedAt,
      specifiedType: const FullType(DateTime),
    );
    yield r'currency';
    yield serializers.serialize(
      object.currency,
      specifiedType: const FullType(String),
    );
    yield r'tiles';
    yield serializers.serialize(
      object.tiles,
      specifiedType: const FullType(HrDashboardTilesDto),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    HrDashboardResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required HrDashboardResponseDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'filters':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(HrDashboardFiltersDto),
          ) as HrDashboardFiltersDto;
          result.filters.replace(valueDes);
          break;
        case r'asOf':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.asOf = valueDes;
          break;
        case r'computedAt':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(DateTime),
          ) as DateTime;
          result.computedAt = valueDes;
          break;
        case r'currency':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.currency = valueDes;
          break;
        case r'tiles':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(HrDashboardTilesDto),
          ) as HrDashboardTilesDto;
          result.tiles.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  HrDashboardResponseDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = HrDashboardResponseDtoBuilder();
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


