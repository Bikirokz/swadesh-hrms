//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'verify_otp_dto.g.dart';

/// VerifyOtpDto
///
/// Properties:
/// * [employeeCode] 
/// * [otp] 
@BuiltValue()
abstract class VerifyOtpDto implements Built<VerifyOtpDto, VerifyOtpDtoBuilder> {
  @BuiltValueField(wireName: r'employee_code')
  String get employeeCode;

  @BuiltValueField(wireName: r'otp')
  String get otp;

  VerifyOtpDto._();

  factory VerifyOtpDto([void updates(VerifyOtpDtoBuilder b)]) = _$VerifyOtpDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VerifyOtpDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VerifyOtpDto> get serializer => _$VerifyOtpDtoSerializer();
}

class _$VerifyOtpDtoSerializer implements PrimitiveSerializer<VerifyOtpDto> {
  @override
  final Iterable<Type> types = const [VerifyOtpDto, _$VerifyOtpDto];

  @override
  final String wireName = r'VerifyOtpDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VerifyOtpDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'employee_code';
    yield serializers.serialize(
      object.employeeCode,
      specifiedType: const FullType(String),
    );
    yield r'otp';
    yield serializers.serialize(
      object.otp,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VerifyOtpDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VerifyOtpDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'employee_code':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.employeeCode = valueDes;
          break;
        case r'otp':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.otp = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VerifyOtpDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VerifyOtpDtoBuilder();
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


