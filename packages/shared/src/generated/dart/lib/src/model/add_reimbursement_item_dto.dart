//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'add_reimbursement_item_dto.g.dart';

/// AddReimbursementItemDto
///
/// Properties:
/// * [expenseDate] 
/// * [category] 
/// * [description] 
/// * [originalAmount] - Integer paise
/// * [billFileId] 
@BuiltValue()
abstract class AddReimbursementItemDto implements Built<AddReimbursementItemDto, AddReimbursementItemDtoBuilder> {
  @BuiltValueField(wireName: r'expense_date')
  String get expenseDate;

  @BuiltValueField(wireName: r'category')
  AddReimbursementItemDtoCategoryEnum get category;
  // enum categoryEnum {  Travel,  Food,  Accommodation,  Fuel,  Other,  };

  @BuiltValueField(wireName: r'description')
  String get description;

  /// Integer paise
  @BuiltValueField(wireName: r'original_amount')
  num get originalAmount;

  @BuiltValueField(wireName: r'bill_file_id')
  String get billFileId;

  AddReimbursementItemDto._();

  factory AddReimbursementItemDto([void updates(AddReimbursementItemDtoBuilder b)]) = _$AddReimbursementItemDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(AddReimbursementItemDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<AddReimbursementItemDto> get serializer => _$AddReimbursementItemDtoSerializer();
}

class _$AddReimbursementItemDtoSerializer implements PrimitiveSerializer<AddReimbursementItemDto> {
  @override
  final Iterable<Type> types = const [AddReimbursementItemDto, _$AddReimbursementItemDto];

  @override
  final String wireName = r'AddReimbursementItemDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    AddReimbursementItemDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'expense_date';
    yield serializers.serialize(
      object.expenseDate,
      specifiedType: const FullType(String),
    );
    yield r'category';
    yield serializers.serialize(
      object.category,
      specifiedType: const FullType(AddReimbursementItemDtoCategoryEnum),
    );
    yield r'description';
    yield serializers.serialize(
      object.description,
      specifiedType: const FullType(String),
    );
    yield r'original_amount';
    yield serializers.serialize(
      object.originalAmount,
      specifiedType: const FullType(num),
    );
    yield r'bill_file_id';
    yield serializers.serialize(
      object.billFileId,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    AddReimbursementItemDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required AddReimbursementItemDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'expense_date':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.expenseDate = valueDes;
          break;
        case r'category':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(AddReimbursementItemDtoCategoryEnum),
          ) as AddReimbursementItemDtoCategoryEnum;
          result.category = valueDes;
          break;
        case r'description':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.description = valueDes;
          break;
        case r'original_amount':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.originalAmount = valueDes;
          break;
        case r'bill_file_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.billFileId = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  AddReimbursementItemDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = AddReimbursementItemDtoBuilder();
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


class AddReimbursementItemDtoCategoryEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'Travel')
  static const AddReimbursementItemDtoCategoryEnum travel = _$addReimbursementItemDtoCategoryEnum_travel;
  @BuiltValueEnumConst(wireName: r'Food')
  static const AddReimbursementItemDtoCategoryEnum food = _$addReimbursementItemDtoCategoryEnum_food;
  @BuiltValueEnumConst(wireName: r'Accommodation')
  static const AddReimbursementItemDtoCategoryEnum accommodation = _$addReimbursementItemDtoCategoryEnum_accommodation;
  @BuiltValueEnumConst(wireName: r'Fuel')
  static const AddReimbursementItemDtoCategoryEnum fuel = _$addReimbursementItemDtoCategoryEnum_fuel;
  @BuiltValueEnumConst(wireName: r'Other')
  static const AddReimbursementItemDtoCategoryEnum other = _$addReimbursementItemDtoCategoryEnum_other;

  static Serializer<AddReimbursementItemDtoCategoryEnum> get serializer => _$addReimbursementItemDtoCategoryEnumSerializer;

  const AddReimbursementItemDtoCategoryEnum._(String name): super(name);

  static BuiltSet<AddReimbursementItemDtoCategoryEnum> get values => _$addReimbursementItemDtoCategoryEnumValues;
  static AddReimbursementItemDtoCategoryEnum valueOf(String name) => _$addReimbursementItemDtoCategoryEnumValueOf(name);
}

