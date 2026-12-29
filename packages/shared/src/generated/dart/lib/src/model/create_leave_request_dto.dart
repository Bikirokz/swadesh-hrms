//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'create_leave_request_dto.g.dart';

/// CreateLeaveRequestDto
///
/// Properties:
/// * [leaveTypeId] 
/// * [fromDate] 
/// * [toDate] 
/// * [isHalfDay] 
/// * [halfDaySession] 
/// * [reason] 
/// * [attachmentFileId] 
@BuiltValue()
abstract class CreateLeaveRequestDto implements Built<CreateLeaveRequestDto, CreateLeaveRequestDtoBuilder> {
  @BuiltValueField(wireName: r'leave_type_id')
  String get leaveTypeId;

  @BuiltValueField(wireName: r'from_date')
  String get fromDate;

  @BuiltValueField(wireName: r'to_date')
  String get toDate;

  @BuiltValueField(wireName: r'is_half_day')
  bool? get isHalfDay;

  @BuiltValueField(wireName: r'half_day_session')
  CreateLeaveRequestDtoHalfDaySessionEnum? get halfDaySession;
  // enum halfDaySessionEnum {  FIRST,  SECOND,  };

  @BuiltValueField(wireName: r'reason')
  String get reason;

  @BuiltValueField(wireName: r'attachment_file_id')
  String? get attachmentFileId;

  CreateLeaveRequestDto._();

  factory CreateLeaveRequestDto([void updates(CreateLeaveRequestDtoBuilder b)]) = _$CreateLeaveRequestDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CreateLeaveRequestDtoBuilder b) => b
      ..isHalfDay = false;

  @BuiltValueSerializer(custom: true)
  static Serializer<CreateLeaveRequestDto> get serializer => _$CreateLeaveRequestDtoSerializer();
}

class _$CreateLeaveRequestDtoSerializer implements PrimitiveSerializer<CreateLeaveRequestDto> {
  @override
  final Iterable<Type> types = const [CreateLeaveRequestDto, _$CreateLeaveRequestDto];

  @override
  final String wireName = r'CreateLeaveRequestDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CreateLeaveRequestDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'leave_type_id';
    yield serializers.serialize(
      object.leaveTypeId,
      specifiedType: const FullType(String),
    );
    yield r'from_date';
    yield serializers.serialize(
      object.fromDate,
      specifiedType: const FullType(String),
    );
    yield r'to_date';
    yield serializers.serialize(
      object.toDate,
      specifiedType: const FullType(String),
    );
    if (object.isHalfDay != null) {
      yield r'is_half_day';
      yield serializers.serialize(
        object.isHalfDay,
        specifiedType: const FullType(bool),
      );
    }
    if (object.halfDaySession != null) {
      yield r'half_day_session';
      yield serializers.serialize(
        object.halfDaySession,
        specifiedType: const FullType.nullable(CreateLeaveRequestDtoHalfDaySessionEnum),
      );
    }
    yield r'reason';
    yield serializers.serialize(
      object.reason,
      specifiedType: const FullType(String),
    );
    if (object.attachmentFileId != null) {
      yield r'attachment_file_id';
      yield serializers.serialize(
        object.attachmentFileId,
        specifiedType: const FullType.nullable(String),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    CreateLeaveRequestDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CreateLeaveRequestDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'leave_type_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.leaveTypeId = valueDes;
          break;
        case r'from_date':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.fromDate = valueDes;
          break;
        case r'to_date':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.toDate = valueDes;
          break;
        case r'is_half_day':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(bool),
          ) as bool?;
          if (valueDes == null) continue;
          result.isHalfDay = valueDes;
          break;
        case r'half_day_session':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(CreateLeaveRequestDtoHalfDaySessionEnum),
          ) as CreateLeaveRequestDtoHalfDaySessionEnum?;
          if (valueDes == null) continue;
          result.halfDaySession = valueDes;
          break;
        case r'reason':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.reason = valueDes;
          break;
        case r'attachment_file_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.attachmentFileId = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  CreateLeaveRequestDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CreateLeaveRequestDtoBuilder();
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


class CreateLeaveRequestDtoHalfDaySessionEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'FIRST')
  static const CreateLeaveRequestDtoHalfDaySessionEnum FIRST = _$createLeaveRequestDtoHalfDaySessionEnum_FIRST;
  @BuiltValueEnumConst(wireName: r'SECOND')
  static const CreateLeaveRequestDtoHalfDaySessionEnum SECOND = _$createLeaveRequestDtoHalfDaySessionEnum_SECOND;

  static Serializer<CreateLeaveRequestDtoHalfDaySessionEnum> get serializer => _$createLeaveRequestDtoHalfDaySessionEnumSerializer;

  const CreateLeaveRequestDtoHalfDaySessionEnum._(String name): super(name);

  static BuiltSet<CreateLeaveRequestDtoHalfDaySessionEnum> get values => _$createLeaveRequestDtoHalfDaySessionEnumValues;
  static CreateLeaveRequestDtoHalfDaySessionEnum valueOf(String name) => _$createLeaveRequestDtoHalfDaySessionEnumValueOf(name);
}

