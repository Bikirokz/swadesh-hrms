//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'reassign_approval_dto.g.dart';

/// ReassignApprovalDto
///
/// Properties:
/// * [assigneeId] 
/// * [reason] 
@BuiltValue()
abstract class ReassignApprovalDto implements Built<ReassignApprovalDto, ReassignApprovalDtoBuilder> {
  @BuiltValueField(wireName: r'assignee_id')
  String get assigneeId;

  @BuiltValueField(wireName: r'reason')
  String get reason;

  ReassignApprovalDto._();

  factory ReassignApprovalDto([void updates(ReassignApprovalDtoBuilder b)]) = _$ReassignApprovalDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(ReassignApprovalDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<ReassignApprovalDto> get serializer => _$ReassignApprovalDtoSerializer();
}

class _$ReassignApprovalDtoSerializer implements PrimitiveSerializer<ReassignApprovalDto> {
  @override
  final Iterable<Type> types = const [ReassignApprovalDto, _$ReassignApprovalDto];

  @override
  final String wireName = r'ReassignApprovalDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    ReassignApprovalDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'assignee_id';
    yield serializers.serialize(
      object.assigneeId,
      specifiedType: const FullType(String),
    );
    yield r'reason';
    yield serializers.serialize(
      object.reason,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    ReassignApprovalDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required ReassignApprovalDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'assignee_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.assigneeId = valueDes;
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
  ReassignApprovalDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = ReassignApprovalDtoBuilder();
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


