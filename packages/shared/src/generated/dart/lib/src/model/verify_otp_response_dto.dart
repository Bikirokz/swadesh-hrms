//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'verify_otp_response_dto.g.dart';

/// VerifyOtpResponseDto
///
/// Properties:
/// * [resetToken] 
@BuiltValue()
abstract class VerifyOtpResponseDto implements Built<VerifyOtpResponseDto, VerifyOtpResponseDtoBuilder> {
  @BuiltValueField(wireName: r'resetToken')
  String get resetToken;

  VerifyOtpResponseDto._();

  factory VerifyOtpResponseDto([void updates(VerifyOtpResponseDtoBuilder b)]) = _$VerifyOtpResponseDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(VerifyOtpResponseDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<VerifyOtpResponseDto> get serializer => _$VerifyOtpResponseDtoSerializer();
}

class _$VerifyOtpResponseDtoSerializer implements PrimitiveSerializer<VerifyOtpResponseDto> {
  @override
  final Iterable<Type> types = const [VerifyOtpResponseDto, _$VerifyOtpResponseDto];

  @override
  final String wireName = r'VerifyOtpResponseDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    VerifyOtpResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'resetToken';
    yield serializers.serialize(
      object.resetToken,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    VerifyOtpResponseDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required VerifyOtpResponseDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'resetToken':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.resetToken = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  VerifyOtpResponseDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = VerifyOtpResponseDtoBuilder();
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


