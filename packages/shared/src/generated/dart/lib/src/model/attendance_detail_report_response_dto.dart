//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:hrms_api_client/src/model/attendance_detail_row_dto.dart';
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'attendance_detail_report_response_dto.g.dart';

/// AttendanceDetailReportResponseDto
///
/// Properties:
/// * [from] 
/// * [to] 
/// * [items] 
@BuiltValue()
abstract class AttendanceDetailReportResponseDto implements Built<AttendanceDetailReportResponseDto, AttendanceDetailReportResponseDtoBuilder> {
  @BuiltValueField(wireName: r'from')
  String get from;

  @BuiltValueField(wireName: r'to')
  String get to;

  @BuiltValueField(wireName: r'items')
  BuiltList<AttendanceDetailRowDto> get items;

  AttendanceDetailReportResponseDto._();

  factory AttendanceDetailReportResponseDto([void updates(AttendanceDetailReportResponseDtoBuilder b)]) = _$AttendanceDetailReportResponseDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(AttendanceDetailReportResponseDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<AttendanceDetailReportResponseDto> get serializer => _$AttendanceDetailReportResponseDtoSerializer();
}

class _$AttendanceDetailReportResponseDtoSerializer implements PrimitiveSerializer<AttendanceDetailReportResponseDto> {
  @override
  final Iterable<Type> types = const [AttendanceDetailReportResponseDto, _$AttendanceDetailReportResponseDto];

  @override
  final String wireName = r'AttendanceDetailReportResponseDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    AttendanceDetailReportResponseDto object, {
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
      specifiedType: const FullType(BuiltList, [FullType(AttendanceDetailRowDto)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    AttendanceDetailReportResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required AttendanceDetailReportResponseDtoBuilder result,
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
            specifiedType: const FullType(BuiltList, [FullType(AttendanceDetailRowDto)]),
          ) as BuiltList<AttendanceDetailRowDto>;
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
  AttendanceDetailReportResponseDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = AttendanceDetailReportResponseDtoBuilder();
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


