//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'approval_decision_dto.g.dart';

/// ApprovalDecisionDto
///
/// Properties:
/// * [comment] 
@BuiltValue()
abstract class ApprovalDecisionDto implements Built<ApprovalDecisionDto, ApprovalDecisionDtoBuilder> {
  @BuiltValueField(wireName: r'comment')
  String? get comment;

  ApprovalDecisionDto._();

  factory ApprovalDecisionDto([void updates(ApprovalDecisionDtoBuilder b)]) = _$ApprovalDecisionDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(ApprovalDecisionDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<ApprovalDecisionDto> get serializer => _$ApprovalDecisionDtoSerializer();
}

class _$ApprovalDecisionDtoSerializer implements PrimitiveSerializer<ApprovalDecisionDto> {
  @override
  final Iterable<Type> types = const [ApprovalDecisionDto, _$ApprovalDecisionDto];

  @override
  final String wireName = r'ApprovalDecisionDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    ApprovalDecisionDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.comment != null) {
      yield r'comment';
      yield serializers.serialize(
        object.comment,
        specifiedType: const FullType(String),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    ApprovalDecisionDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required ApprovalDecisionDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'comment':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.comment = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  ApprovalDecisionDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = ApprovalDecisionDtoBuilder();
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


