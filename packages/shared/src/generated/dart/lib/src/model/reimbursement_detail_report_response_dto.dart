//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:hrms_api_client/src/model/reimbursement_detail_row_dto.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'reimbursement_detail_report_response_dto.g.dart';

/// ReimbursementDetailReportResponseDto
///
/// Properties:
/// * [from] 
/// * [to] 
/// * [currency] 
/// * [items] 
@BuiltValue()
abstract class ReimbursementDetailReportResponseDto implements Built<ReimbursementDetailReportResponseDto, ReimbursementDetailReportResponseDtoBuilder> {
  @BuiltValueField(wireName: r'from')
  String get from;

  @BuiltValueField(wireName: r'to')
  String get to;

  @BuiltValueField(wireName: r'currency')
  String get currency;

  @BuiltValueField(wireName: r'items')
  BuiltList<ReimbursementDetailRowDto> get items;

  ReimbursementDetailReportResponseDto._();

  factory ReimbursementDetailReportResponseDto([void updates(ReimbursementDetailReportResponseDtoBuilder b)]) = _$ReimbursementDetailReportResponseDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(ReimbursementDetailReportResponseDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<ReimbursementDetailReportResponseDto> get serializer => _$ReimbursementDetailReportResponseDtoSerializer();
}

class _$ReimbursementDetailReportResponseDtoSerializer implements PrimitiveSerializer<ReimbursementDetailReportResponseDto> {
  @override
  final Iterable<Type> types = const [ReimbursementDetailReportResponseDto, _$ReimbursementDetailReportResponseDto];

  @override
  final String wireName = r'ReimbursementDetailReportResponseDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    ReimbursementDetailReportResponseDto object, {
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
    yield r'currency';
    yield serializers.serialize(
      object.currency,
      specifiedType: const FullType(String),
    );
    yield r'items';
    yield serializers.serialize(
      object.items,
      specifiedType: const FullType(BuiltList, [FullType(ReimbursementDetailRowDto)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    ReimbursementDetailReportResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required ReimbursementDetailReportResponseDtoBuilder result,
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
        case r'currency':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.currency = valueDes;
          break;
        case r'items':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(ReimbursementDetailRowDto)]),
          ) as BuiltList<ReimbursementDetailRowDto>;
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
  ReimbursementDetailReportResponseDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = ReimbursementDetailReportResponseDtoBuilder();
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


