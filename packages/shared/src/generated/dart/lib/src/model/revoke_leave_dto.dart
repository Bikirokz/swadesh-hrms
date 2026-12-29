//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'revoke_leave_dto.g.dart';

/// RevokeLeaveDto
///
/// Properties:
/// * [reason] 
@BuiltValue()
abstract class RevokeLeaveDto implements Built<RevokeLeaveDto, RevokeLeaveDtoBuilder> {
  @BuiltValueField(wireName: r'reason')
  String get reason;

  RevokeLeaveDto._();

  factory RevokeLeaveDto([void updates(RevokeLeaveDtoBuilder b)]) = _$RevokeLeaveDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(RevokeLeaveDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<RevokeLeaveDto> get serializer => _$RevokeLeaveDtoSerializer();
}

class _$RevokeLeaveDtoSerializer implements PrimitiveSerializer<RevokeLeaveDto> {
  @override
  final Iterable<Type> types = const [RevokeLeaveDto, _$RevokeLeaveDto];

  @override
  final String wireName = r'RevokeLeaveDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    RevokeLeaveDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'reason';
    yield serializers.serialize(
      object.reason,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    RevokeLeaveDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required RevokeLeaveDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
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
  RevokeLeaveDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = RevokeLeaveDtoBuilder();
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


