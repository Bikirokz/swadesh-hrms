//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'allowance_item_dto.g.dart';

/// AllowanceItemDto
///
/// Properties:
/// * [name] 
/// * [amountPaise] - Monthly amount in integer paise
@BuiltValue()
abstract class AllowanceItemDto implements Built<AllowanceItemDto, AllowanceItemDtoBuilder> {
  @BuiltValueField(wireName: r'name')
  String get name;

  /// Monthly amount in integer paise
  @BuiltValueField(wireName: r'amount_paise')
  num get amountPaise;

  AllowanceItemDto._();

  factory AllowanceItemDto([void updates(AllowanceItemDtoBuilder b)]) = _$AllowanceItemDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(AllowanceItemDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<AllowanceItemDto> get serializer => _$AllowanceItemDtoSerializer();
}

class _$AllowanceItemDtoSerializer implements PrimitiveSerializer<AllowanceItemDto> {
  @override
  final Iterable<Type> types = const [AllowanceItemDto, _$AllowanceItemDto];

  @override
  final String wireName = r'AllowanceItemDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    AllowanceItemDto object, {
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
    AllowanceItemDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required AllowanceItemDtoBuilder result,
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
  AllowanceItemDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = AllowanceItemDtoBuilder();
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


