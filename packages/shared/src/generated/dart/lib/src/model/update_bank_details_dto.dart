//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'update_bank_details_dto.g.dart';

/// UpdateBankDetailsDto
///
/// Properties:
/// * [bankAccountNo] 
/// * [bankIfsc] 
/// * [bankAccountName] 
@BuiltValue()
abstract class UpdateBankDetailsDto implements Built<UpdateBankDetailsDto, UpdateBankDetailsDtoBuilder> {
  @BuiltValueField(wireName: r'bank_account_no')
  String get bankAccountNo;

  @BuiltValueField(wireName: r'bank_ifsc')
  String get bankIfsc;

  @BuiltValueField(wireName: r'bank_account_name')
  String get bankAccountName;

  UpdateBankDetailsDto._();

  factory UpdateBankDetailsDto([void updates(UpdateBankDetailsDtoBuilder b)]) = _$UpdateBankDetailsDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(UpdateBankDetailsDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<UpdateBankDetailsDto> get serializer => _$UpdateBankDetailsDtoSerializer();
}

class _$UpdateBankDetailsDtoSerializer implements PrimitiveSerializer<UpdateBankDetailsDto> {
  @override
  final Iterable<Type> types = const [UpdateBankDetailsDto, _$UpdateBankDetailsDto];

  @override
  final String wireName = r'UpdateBankDetailsDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    UpdateBankDetailsDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'bank_account_no';
    yield serializers.serialize(
      object.bankAccountNo,
      specifiedType: const FullType(String),
    );
    yield r'bank_ifsc';
    yield serializers.serialize(
      object.bankIfsc,
      specifiedType: const FullType(String),
    );
    yield r'bank_account_name';
    yield serializers.serialize(
      object.bankAccountName,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    UpdateBankDetailsDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required UpdateBankDetailsDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'bank_account_no':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.bankAccountNo = valueDes;
          break;
        case r'bank_ifsc':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.bankIfsc = valueDes;
          break;
        case r'bank_account_name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.bankAccountName = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  UpdateBankDetailsDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = UpdateBankDetailsDtoBuilder();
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


