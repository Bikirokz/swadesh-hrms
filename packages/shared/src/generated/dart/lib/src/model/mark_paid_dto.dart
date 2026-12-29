//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'mark_paid_dto.g.dart';

/// MarkPaidDto
///
/// Properties:
/// * [paymentRef] 
/// * [paidAt] 
@BuiltValue()
abstract class MarkPaidDto implements Built<MarkPaidDto, MarkPaidDtoBuilder> {
  @BuiltValueField(wireName: r'payment_ref')
  String get paymentRef;

  @BuiltValueField(wireName: r'paid_at')
  String? get paidAt;

  MarkPaidDto._();

  factory MarkPaidDto([void updates(MarkPaidDtoBuilder b)]) = _$MarkPaidDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(MarkPaidDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<MarkPaidDto> get serializer => _$MarkPaidDtoSerializer();
}

class _$MarkPaidDtoSerializer implements PrimitiveSerializer<MarkPaidDto> {
  @override
  final Iterable<Type> types = const [MarkPaidDto, _$MarkPaidDto];

  @override
  final String wireName = r'MarkPaidDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    MarkPaidDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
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
    MarkPaidDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required MarkPaidDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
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
  MarkPaidDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = MarkPaidDtoBuilder();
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


