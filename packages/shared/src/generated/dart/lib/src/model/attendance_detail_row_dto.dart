//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'attendance_detail_row_dto.g.dart';

/// AttendanceDetailRowDto
///
/// Properties:
/// * [date] 
/// * [employeeCode] 
/// * [employeeName] 
/// * [departmentName] 
/// * [status] 
/// * [checkInAt] 
/// * [checkOutAt] 
/// * [workedMinutes] 
/// * [missedCheckOut] 
/// * [workedOnNonWorkingDay] 
/// * [source_] 
@BuiltValue()
abstract class AttendanceDetailRowDto implements Built<AttendanceDetailRowDto, AttendanceDetailRowDtoBuilder> {
  @BuiltValueField(wireName: r'date')
  String get date;

  @BuiltValueField(wireName: r'employeeCode')
  String get employeeCode;

  @BuiltValueField(wireName: r'employeeName')
  String get employeeName;

  @BuiltValueField(wireName: r'departmentName')
  String get departmentName;

  @BuiltValueField(wireName: r'status')
  AttendanceDetailRowDtoStatusEnum get status;
  // enum statusEnum {  PRESENT,  HALF_DAY,  ABSENT,  LEAVE,  WEEKOFF,  HOLIDAY,  };

  @BuiltValueField(wireName: r'checkInAt')
  String get checkInAt;

  @BuiltValueField(wireName: r'checkOutAt')
  String get checkOutAt;

  @BuiltValueField(wireName: r'workedMinutes')
  num get workedMinutes;

  @BuiltValueField(wireName: r'missedCheckOut')
  bool get missedCheckOut;

  @BuiltValueField(wireName: r'workedOnNonWorkingDay')
  bool get workedOnNonWorkingDay;

  @BuiltValueField(wireName: r'source')
  AttendanceDetailRowDtoSource_Enum get source_;
  // enum source_Enum {  APP,  WEB,  ADMIN_CORRECTION,  };

  AttendanceDetailRowDto._();

  factory AttendanceDetailRowDto([void updates(AttendanceDetailRowDtoBuilder b)]) = _$AttendanceDetailRowDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(AttendanceDetailRowDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<AttendanceDetailRowDto> get serializer => _$AttendanceDetailRowDtoSerializer();
}

class _$AttendanceDetailRowDtoSerializer implements PrimitiveSerializer<AttendanceDetailRowDto> {
  @override
  final Iterable<Type> types = const [AttendanceDetailRowDto, _$AttendanceDetailRowDto];

  @override
  final String wireName = r'AttendanceDetailRowDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    AttendanceDetailRowDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'date';
    yield serializers.serialize(
      object.date,
      specifiedType: const FullType(String),
    );
    yield r'employeeCode';
    yield serializers.serialize(
      object.employeeCode,
      specifiedType: const FullType(String),
    );
    yield r'employeeName';
    yield serializers.serialize(
      object.employeeName,
      specifiedType: const FullType(String),
    );
    yield r'departmentName';
    yield serializers.serialize(
      object.departmentName,
      specifiedType: const FullType(String),
    );
    yield r'status';
    yield serializers.serialize(
      object.status,
      specifiedType: const FullType(AttendanceDetailRowDtoStatusEnum),
    );
    yield r'checkInAt';
    yield serializers.serialize(
      object.checkInAt,
      specifiedType: const FullType(String),
    );
    yield r'checkOutAt';
    yield serializers.serialize(
      object.checkOutAt,
      specifiedType: const FullType(String),
    );
    yield r'workedMinutes';
    yield serializers.serialize(
      object.workedMinutes,
      specifiedType: const FullType(num),
    );
    yield r'missedCheckOut';
    yield serializers.serialize(
      object.missedCheckOut,
      specifiedType: const FullType(bool),
    );
    yield r'workedOnNonWorkingDay';
    yield serializers.serialize(
      object.workedOnNonWorkingDay,
      specifiedType: const FullType(bool),
    );
    yield r'source';
    yield serializers.serialize(
      object.source_,
      specifiedType: const FullType(AttendanceDetailRowDtoSource_Enum),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    AttendanceDetailRowDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required AttendanceDetailRowDtoBuilder result,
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
        case r'employeeCode':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.employeeCode = valueDes;
          break;
        case r'employeeName':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.employeeName = valueDes;
          break;
        case r'departmentName':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.departmentName = valueDes;
          break;
        case r'status':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(AttendanceDetailRowDtoStatusEnum),
          ) as AttendanceDetailRowDtoStatusEnum;
          result.status = valueDes;
          break;
        case r'checkInAt':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.checkInAt = valueDes;
          break;
        case r'checkOutAt':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.checkOutAt = valueDes;
          break;
        case r'workedMinutes':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.workedMinutes = valueDes;
          break;
        case r'missedCheckOut':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(bool),
          ) as bool;
          result.missedCheckOut = valueDes;
          break;
        case r'workedOnNonWorkingDay':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(bool),
          ) as bool;
          result.workedOnNonWorkingDay = valueDes;
          break;
        case r'source':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(AttendanceDetailRowDtoSource_Enum),
          ) as AttendanceDetailRowDtoSource_Enum;
          result.source_ = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  AttendanceDetailRowDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = AttendanceDetailRowDtoBuilder();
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


class AttendanceDetailRowDtoStatusEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'PRESENT')
  static const AttendanceDetailRowDtoStatusEnum PRESENT = _$attendanceDetailRowDtoStatusEnum_PRESENT;
  @BuiltValueEnumConst(wireName: r'HALF_DAY')
  static const AttendanceDetailRowDtoStatusEnum HALF_DAY = _$attendanceDetailRowDtoStatusEnum_HALF_DAY;
  @BuiltValueEnumConst(wireName: r'ABSENT')
  static const AttendanceDetailRowDtoStatusEnum ABSENT = _$attendanceDetailRowDtoStatusEnum_ABSENT;
  @BuiltValueEnumConst(wireName: r'LEAVE')
  static const AttendanceDetailRowDtoStatusEnum LEAVE = _$attendanceDetailRowDtoStatusEnum_LEAVE;
  @BuiltValueEnumConst(wireName: r'WEEKOFF')
  static const AttendanceDetailRowDtoStatusEnum WEEKOFF = _$attendanceDetailRowDtoStatusEnum_WEEKOFF;
  @BuiltValueEnumConst(wireName: r'HOLIDAY')
  static const AttendanceDetailRowDtoStatusEnum HOLIDAY = _$attendanceDetailRowDtoStatusEnum_HOLIDAY;

  static Serializer<AttendanceDetailRowDtoStatusEnum> get serializer => _$attendanceDetailRowDtoStatusEnumSerializer;

  const AttendanceDetailRowDtoStatusEnum._(String name): super(name);

  static BuiltSet<AttendanceDetailRowDtoStatusEnum> get values => _$attendanceDetailRowDtoStatusEnumValues;
  static AttendanceDetailRowDtoStatusEnum valueOf(String name) => _$attendanceDetailRowDtoStatusEnumValueOf(name);
}

class AttendanceDetailRowDtoSource_Enum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'APP')
  static const AttendanceDetailRowDtoSource_Enum APP = _$attendanceDetailRowDtoSourceEnum_APP;
  @BuiltValueEnumConst(wireName: r'WEB')
  static const AttendanceDetailRowDtoSource_Enum WEB = _$attendanceDetailRowDtoSourceEnum_WEB;
  @BuiltValueEnumConst(wireName: r'ADMIN_CORRECTION')
  static const AttendanceDetailRowDtoSource_Enum ADMIN_CORRECTION = _$attendanceDetailRowDtoSourceEnum_ADMIN_CORRECTION;

  static Serializer<AttendanceDetailRowDtoSource_Enum> get serializer => _$attendanceDetailRowDtoSourceEnumSerializer;

  const AttendanceDetailRowDtoSource_Enum._(String name): super(name);

  static BuiltSet<AttendanceDetailRowDtoSource_Enum> get values => _$attendanceDetailRowDtoSourceEnumValues;
  static AttendanceDetailRowDtoSource_Enum valueOf(String name) => _$attendanceDetailRowDtoSourceEnumValueOf(name);
}

