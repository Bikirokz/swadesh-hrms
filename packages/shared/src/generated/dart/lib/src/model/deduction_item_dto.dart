//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'deduction_item_dto.g.dart';

/// DeductionItemDto
///
/// Properties:
/// * [name] 
/// * [amountPaise] - Amount in integer paise
@BuiltValue()
abstract class DeductionItemDto implements Built<DeductionItemDto, DeductionItemDtoBuilder> {
  @BuiltValueField(wireName: r'name')
  String get name;

  /// Amount in integer paise
  @BuiltValueField(wireName: r'amount_paise')
  num get amountPaise;

  DeductionItemDto._();

  factory DeductionItemDto([void updates(DeductionItemDtoBuilder b)]) = _$DeductionItemDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(DeductionItemDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<DeductionItemDto> get serializer => _$DeductionItemDtoSerializer();
}

class _$DeductionItemDtoSerializer implements PrimitiveSerializer<DeductionItemDto> {
  @override
  final Iterable<Type> types = const [DeductionItemDto, _$DeductionItemDto];

  @override
  final String wireName = r'DeductionItemDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    DeductionItemDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'name';
    yield serializers.serialize(
      object.name,
      specifiedType: const FullType(String),
    );
    yield r'amount_paise';
    yield serializers.serialize(
      object.amountPaise,
      specifiedType: const FullType(num),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    DeductionItemDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required DeductionItemDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.name = valueDes;
          break;
        case r'amount_paise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.amountPaise = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  DeductionItemDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = DeductionItemDtoBuilder();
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


