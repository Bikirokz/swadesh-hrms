//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'create_correction_dto.g.dart';

/// CreateCorrectionDto
///
/// Properties:
/// * [date] 
/// * [requestedCheckIn] 
/// * [requestedCheckOut] 
/// * [reason] 
@BuiltValue()
abstract class CreateCorrectionDto implements Built<CreateCorrectionDto, CreateCorrectionDtoBuilder> {
  @BuiltValueField(wireName: r'date')
  String get date;

  @BuiltValueField(wireName: r'requested_check_in')
  String? get requestedCheckIn;

  @BuiltValueField(wireName: r'requested_check_out')
  String? get requestedCheckOut;

  @BuiltValueField(wireName: r'reason')
  String get reason;

  CreateCorrectionDto._();

  factory CreateCorrectionDto([void updates(CreateCorrectionDtoBuilder b)]) = _$CreateCorrectionDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CreateCorrectionDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<CreateCorrectionDto> get serializer => _$CreateCorrectionDtoSerializer();
}

class _$CreateCorrectionDtoSerializer implements PrimitiveSerializer<CreateCorrectionDto> {
  @override
  final Iterable<Type> types = const [CreateCorrectionDto, _$CreateCorrectionDto];

  @override
  final String wireName = r'CreateCorrectionDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CreateCorrectionDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'date';
    yield serializers.serialize(
      object.date,
      specifiedType: const FullType(String),
    );
    if (object.requestedCheckIn != null) {
      yield r'requested_check_in';
      yield serializers.serialize(
        object.requestedCheckIn,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.requestedCheckOut != null) {
      yield r'requested_check_out';
      yield serializers.serialize(
        object.requestedCheckOut,
        specifiedType: const FullType.nullable(String),
      );
    }
    yield r'reason';
    yield serializers.serialize(
      object.reason,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    CreateCorrectionDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CreateCorrectionDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'date':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.date = valueDes;
          break;
        case r'requested_check_in':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.requestedCheckIn = valueDes;
          break;
        case r'requested_check_out':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.requestedCheckOut = valueDes;
          break;
        case r'reason':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.reason = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  CreateCorrectionDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CreateCorrectionDtoBuilder();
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


