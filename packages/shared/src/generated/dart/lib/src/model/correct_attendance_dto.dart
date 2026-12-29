//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'correct_attendance_dto.g.dart';

/// CorrectAttendanceDto
///
/// Properties:
/// * [checkInAt] 
/// * [checkOutAt] 
/// * [status] 
/// * [reason] 
@BuiltValue()
abstract class CorrectAttendanceDto implements Built<CorrectAttendanceDto, CorrectAttendanceDtoBuilder> {
  @BuiltValueField(wireName: r'check_in_at')
  String? get checkInAt;

  @BuiltValueField(wireName: r'check_out_at')
  String? get checkOutAt;

  @BuiltValueField(wireName: r'status')
  CorrectAttendanceDtoStatusEnum? get status;
  // enum statusEnum {  PRESENT,  HALF_DAY,  ABSENT,  LEAVE,  WEEKOFF,  HOLIDAY,  };

  @BuiltValueField(wireName: r'reason')
  String get reason;

  CorrectAttendanceDto._();

  factory CorrectAttendanceDto([void updates(CorrectAttendanceDtoBuilder b)]) = _$CorrectAttendanceDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CorrectAttendanceDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<CorrectAttendanceDto> get serializer => _$CorrectAttendanceDtoSerializer();
}

class _$CorrectAttendanceDtoSerializer implements PrimitiveSerializer<CorrectAttendanceDto> {
  @override
  final Iterable<Type> types = const [CorrectAttendanceDto, _$CorrectAttendanceDto];

  @override
  final String wireName = r'CorrectAttendanceDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CorrectAttendanceDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.checkInAt != null) {
      yield r'check_in_at';
      yield serializers.serialize(
        object.checkInAt,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.checkOutAt != null) {
      yield r'check_out_at';
      yield serializers.serialize(
        object.checkOutAt,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.status != null) {
      yield r'status';
      yield serializers.serialize(
        object.status,
        specifiedType: const FullType(CorrectAttendanceDtoStatusEnum),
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
    CorrectAttendanceDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CorrectAttendanceDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'check_in_at':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.checkInAt = valueDes;
          break;
        case r'check_out_at':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.checkOutAt = valueDes;
          break;
        case r'status':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(CorrectAttendanceDtoStatusEnum),
          ) as CorrectAttendanceDtoStatusEnum?;
          if (valueDes == null) continue;
          result.status = valueDes;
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
  CorrectAttendanceDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CorrectAttendanceDtoBuilder();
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


class CorrectAttendanceDtoStatusEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'PRESENT')
  static const CorrectAttendanceDtoStatusEnum PRESENT = _$correctAttendanceDtoStatusEnum_PRESENT;
  @BuiltValueEnumConst(wireName: r'HALF_DAY')
  static const CorrectAttendanceDtoStatusEnum HALF_DAY = _$correctAttendanceDtoStatusEnum_HALF_DAY;
  @BuiltValueEnumConst(wireName: r'ABSENT')
  static const CorrectAttendanceDtoStatusEnum ABSENT = _$correctAttendanceDtoStatusEnum_ABSENT;
  @BuiltValueEnumConst(wireName: r'LEAVE')
  static const CorrectAttendanceDtoStatusEnum LEAVE = _$correctAttendanceDtoStatusEnum_LEAVE;
  @BuiltValueEnumConst(wireName: r'WEEKOFF')
  static const CorrectAttendanceDtoStatusEnum WEEKOFF = _$correctAttendanceDtoStatusEnum_WEEKOFF;
  @BuiltValueEnumConst(wireName: r'HOLIDAY')
  static const CorrectAttendanceDtoStatusEnum HOLIDAY = _$correctAttendanceDtoStatusEnum_HOLIDAY;

  static Serializer<CorrectAttendanceDtoStatusEnum> get serializer => _$correctAttendanceDtoStatusEnumSerializer;

  const CorrectAttendanceDtoStatusEnum._(String name): super(name);

  static BuiltSet<CorrectAttendanceDtoStatusEnum> get values => _$correctAttendanceDtoStatusEnumValues;
  static CorrectAttendanceDtoStatusEnum valueOf(String name) => _$correctAttendanceDtoStatusEnumValueOf(name);
}

