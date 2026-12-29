//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'mark_payroll_paid_dto.g.dart';

/// MarkPayrollPaidDto
///
/// Properties:
/// * [itemIds] - Optional subset of payroll_item IDs; omit to mark all eligible UNPAID items
/// * [utr] 
/// * [paidAt] 
@BuiltValue()
abstract class MarkPayrollPaidDto implements Built<MarkPayrollPaidDto, MarkPayrollPaidDtoBuilder> {
  /// Optional subset of payroll_item IDs; omit to mark all eligible UNPAID items
  @BuiltValueField(wireName: r'item_ids')
  BuiltList<String>? get itemIds;

  @BuiltValueField(wireName: r'utr')
  String? get utr;

  @BuiltValueField(wireName: r'paid_at')
  String? get paidAt;

  MarkPayrollPaidDto._();

  factory MarkPayrollPaidDto([void updates(MarkPayrollPaidDtoBuilder b)]) = _$MarkPayrollPaidDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(MarkPayrollPaidDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<MarkPayrollPaidDto> get serializer => _$MarkPayrollPaidDtoSerializer();
}

class _$MarkPayrollPaidDtoSerializer implements PrimitiveSerializer<MarkPayrollPaidDto> {
  @override
  final Iterable<Type> types = const [MarkPayrollPaidDto, _$MarkPayrollPaidDto];

  @override
  final String wireName = r'MarkPayrollPaidDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    MarkPayrollPaidDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.itemIds != null) {
      yield r'item_ids';
      yield serializers.serialize(
        object.itemIds,
        specifiedType: const FullType(BuiltList, [FullType(String)]),
      );
    }
    if (object.utr != null) {
      yield r'utr';
      yield serializers.serialize(
        object.utr,
        specifiedType: const FullType(String),
      );
    }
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
    MarkPayrollPaidDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required MarkPayrollPaidDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'item_ids':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(BuiltList, [FullType(String)]),
          ) as BuiltList<String>?;
          if (valueDes == null) continue;
          result.itemIds.replace(valueDes);
          break;
        case r'utr':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.utr = valueDes;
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
  MarkPayrollPaidDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = MarkPayrollPaidDtoBuilder();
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


