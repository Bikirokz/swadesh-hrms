//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'mark_paid_bulk_dto.g.dart';

/// MarkPaidBulkDto
///
/// Properties:
/// * [claimIds] 
/// * [paymentRef] 
/// * [paidAt] 
@BuiltValue()
abstract class MarkPaidBulkDto implements Built<MarkPaidBulkDto, MarkPaidBulkDtoBuilder> {
  @BuiltValueField(wireName: r'claim_ids')
  BuiltList<String> get claimIds;

  @BuiltValueField(wireName: r'payment_ref')
  String get paymentRef;

  @BuiltValueField(wireName: r'paid_at')
  String? get paidAt;

  MarkPaidBulkDto._();

  factory MarkPaidBulkDto([void updates(MarkPaidBulkDtoBuilder b)]) = _$MarkPaidBulkDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(MarkPaidBulkDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<MarkPaidBulkDto> get serializer => _$MarkPaidBulkDtoSerializer();
}

class _$MarkPaidBulkDtoSerializer implements PrimitiveSerializer<MarkPaidBulkDto> {
  @override
  final Iterable<Type> types = const [MarkPaidBulkDto, _$MarkPaidBulkDto];

  @override
  final String wireName = r'MarkPaidBulkDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    MarkPaidBulkDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'claim_ids';
    yield serializers.serialize(
      object.claimIds,
      specifiedType: const FullType(BuiltList, [FullType(String)]),
    );
    yield r'payment_ref';
    yield serializers.serialize(
      object.paymentRef,
      specifiedType: const FullType(String),
    );
    if (object.paidAt != null) {
      yield r'paid_at';
      yield serializers.serialize(
        object.paidAt,
        specifiedType: const FullType(String),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    MarkPaidBulkDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required MarkPaidBulkDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'claim_ids':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(String)]),
          ) as BuiltList<String>;
          result.claimIds.replace(valueDes);
          break;
        case r'payment_ref':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.paymentRef = valueDes;
          break;
        case r'paid_at':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.paidAt = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  MarkPaidBulkDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = MarkPaidBulkDtoBuilder();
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


