//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:hrms_api_client/src/model/leave_detail_row_dto.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'leave_detail_report_response_dto.g.dart';

/// LeaveDetailReportResponseDto
///
/// Properties:
/// * [from] 
/// * [to] 
/// * [items] 
@BuiltValue()
abstract class LeaveDetailReportResponseDto implements Built<LeaveDetailReportResponseDto, LeaveDetailReportResponseDtoBuilder> {
  @BuiltValueField(wireName: r'from')
  String get from;

  @BuiltValueField(wireName: r'to')
  String get to;

  @BuiltValueField(wireName: r'items')
  BuiltList<LeaveDetailRowDto> get items;

  LeaveDetailReportResponseDto._();

  factory LeaveDetailReportResponseDto([void updates(LeaveDetailReportResponseDtoBuilder b)]) = _$LeaveDetailReportResponseDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(LeaveDetailReportResponseDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<LeaveDetailReportResponseDto> get serializer => _$LeaveDetailReportResponseDtoSerializer();
}

class _$LeaveDetailReportResponseDtoSerializer implements PrimitiveSerializer<LeaveDetailReportResponseDto> {
  @override
  final Iterable<Type> types = const [LeaveDetailReportResponseDto, _$LeaveDetailReportResponseDto];

  @override
  final String wireName = r'LeaveDetailReportResponseDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    LeaveDetailReportResponseDto object, {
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
      specifiedType: const FullType(BuiltList, [FullType(LeaveDetailRowDto)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    LeaveDetailReportResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required LeaveDetailReportResponseDtoBuilder result,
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
            specifiedType: const FullType(BuiltList, [FullType(LeaveDetailRowDto)]),
          ) as BuiltList<LeaveDetailRowDto>;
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
  LeaveDetailReportResponseDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = LeaveDetailReportResponseDtoBuilder();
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


