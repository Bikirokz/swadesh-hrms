//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:hrms_api_client/src/model/non_working_day_punch_row_dto.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'non_working_day_punches_report_response_dto.g.dart';

/// NonWorkingDayPunchesReportResponseDto
///
/// Properties:
/// * [from] 
/// * [to] 
/// * [items] 
@BuiltValue()
abstract class NonWorkingDayPunchesReportResponseDto implements Built<NonWorkingDayPunchesReportResponseDto, NonWorkingDayPunchesReportResponseDtoBuilder> {
  @BuiltValueField(wireName: r'from')
  String get from;

  @BuiltValueField(wireName: r'to')
  String get to;

  @BuiltValueField(wireName: r'items')
  BuiltList<NonWorkingDayPunchRowDto> get items;

  NonWorkingDayPunchesReportResponseDto._();

  factory NonWorkingDayPunchesReportResponseDto([void updates(NonWorkingDayPunchesReportResponseDtoBuilder b)]) = _$NonWorkingDayPunchesReportResponseDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(NonWorkingDayPunchesReportResponseDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<NonWorkingDayPunchesReportResponseDto> get serializer => _$NonWorkingDayPunchesReportResponseDtoSerializer();
}

class _$NonWorkingDayPunchesReportResponseDtoSerializer implements PrimitiveSerializer<NonWorkingDayPunchesReportResponseDto> {
  @override
  final Iterable<Type> types = const [NonWorkingDayPunchesReportResponseDto, _$NonWorkingDayPunchesReportResponseDto];

  @override
  final String wireName = r'NonWorkingDayPunchesReportResponseDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    NonWorkingDayPunchesReportResponseDto object, {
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
    yield r'items';
    yield serializers.serialize(
      object.items,
      specifiedType: const FullType(BuiltList, [FullType(NonWorkingDayPunchRowDto)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    NonWorkingDayPunchesReportResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required NonWorkingDayPunchesReportResponseDtoBuilder result,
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
        case r'items':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(NonWorkingDayPunchRowDto)]),
          ) as BuiltList<NonWorkingDayPunchRowDto>;
          result.items.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  NonWorkingDayPunchesReportResponseDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = NonWorkingDayPunchesReportResponseDtoBuilder();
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


