//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'generate_payout_sheet_dto.g.dart';

/// GeneratePayoutSheetDto
///
/// Properties:
/// * [format] 
/// * [paymentMode] 
@BuiltValue()
abstract class GeneratePayoutSheetDto implements Built<GeneratePayoutSheetDto, GeneratePayoutSheetDtoBuilder> {
  @BuiltValueField(wireName: r'format')
  String? get format;

  @BuiltValueField(wireName: r'payment_mode')
  GeneratePayoutSheetDtoPaymentModeEnum? get paymentMode;
  // enum paymentModeEnum {  NEFT,  IMPS,  };

  GeneratePayoutSheetDto._();

  factory GeneratePayoutSheetDto([void updates(GeneratePayoutSheetDtoBuilder b)]) = _$GeneratePayoutSheetDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(GeneratePayoutSheetDtoBuilder b) => b
      ..format = 'csv'
      ..paymentMode = GeneratePayoutSheetDtoPaymentModeEnum.valueOf('NEFT');

  @BuiltValueSerializer(custom: true)
  static Serializer<GeneratePayoutSheetDto> get serializer => _$GeneratePayoutSheetDtoSerializer();
}

class _$GeneratePayoutSheetDtoSerializer implements PrimitiveSerializer<GeneratePayoutSheetDto> {
  @override
  final Iterable<Type> types = const [GeneratePayoutSheetDto, _$GeneratePayoutSheetDto];

  @override
  final String wireName = r'GeneratePayoutSheetDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    GeneratePayoutSheetDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.format != null) {
      yield r'format';
      yield serializers.serialize(
        object.format,
        specifiedType: const FullType(String),
      );
    }
    if (object.paymentMode != null) {
      yield r'payment_mode';
      yield serializers.serialize(
        object.paymentMode,
        specifiedType: const FullType(GeneratePayoutSheetDtoPaymentModeEnum),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    GeneratePayoutSheetDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required GeneratePayoutSheetDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'format':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.format = valueDes;
          break;
        case r'payment_mode':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(GeneratePayoutSheetDtoPaymentModeEnum),
          ) as GeneratePayoutSheetDtoPaymentModeEnum?;
          if (valueDes == null) continue;
          result.paymentMode = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  GeneratePayoutSheetDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = GeneratePayoutSheetDtoBuilder();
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


class GeneratePayoutSheetDtoPaymentModeEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'NEFT')
  static const GeneratePayoutSheetDtoPaymentModeEnum NEFT = _$generatePayoutSheetDtoPaymentModeEnum_NEFT;
  @BuiltValueEnumConst(wireName: r'IMPS')
  static const GeneratePayoutSheetDtoPaymentModeEnum IMPS = _$generatePayoutSheetDtoPaymentModeEnum_IMPS;

  static Serializer<GeneratePayoutSheetDtoPaymentModeEnum> get serializer => _$generatePayoutSheetDtoPaymentModeEnumSerializer;

  const GeneratePayoutSheetDtoPaymentModeEnum._(String name): super(name);

  static BuiltSet<GeneratePayoutSheetDtoPaymentModeEnum> get values => _$generatePayoutSheetDtoPaymentModeEnumValues;
  static GeneratePayoutSheetDtoPaymentModeEnum valueOf(String name) => _$generatePayoutSheetDtoPaymentModeEnumValueOf(name);
}

