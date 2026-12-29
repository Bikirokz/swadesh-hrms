//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'attendance_record_dto.g.dart';

/// AttendanceRecordDto
///
/// Properties:
/// * [id] 
/// * [userId] 
/// * [employeeCode] 
/// * [employeeName] 
/// * [departmentName] 
/// * [date] 
/// * [checkInAt] 
/// * [checkInLocationName] 
/// * [checkInDistanceM] 
/// * [checkOutAt] 
/// * [checkOutLocationName] 
/// * [checkOutDistanceM] 
/// * [status] 
/// * [workedMinutes] 
/// * [missedCheckOut] 
/// * [workedOnNonWorkingDay] 
/// * [isMockLocationFlag] 
/// * [source_] 
@BuiltValue()
abstract class AttendanceRecordDto implements Built<AttendanceRecordDto, AttendanceRecordDtoBuilder> {
  @BuiltValueField(wireName: r'id')
  String get id;

  @BuiltValueField(wireName: r'userId')
  String get userId;

  @BuiltValueField(wireName: r'employeeCode')
  String? get employeeCode;

  @BuiltValueField(wireName: r'employeeName')
  String? get employeeName;

  @BuiltValueField(wireName: r'departmentName')
  String? get departmentName;

  @BuiltValueField(wireName: r'date')
  String get date;

  @BuiltValueField(wireName: r'checkInAt')
  String? get checkInAt;

  @BuiltValueField(wireName: r'checkInLocationName')
  String? get checkInLocationName;

  @BuiltValueField(wireName: r'checkInDistanceM')
  num? get checkInDistanceM;

  @BuiltValueField(wireName: r'checkOutAt')
  String? get checkOutAt;

  @BuiltValueField(wireName: r'checkOutLocationName')
  String? get checkOutLocationName;

  @BuiltValueField(wireName: r'checkOutDistanceM')
  num? get checkOutDistanceM;

  @BuiltValueField(wireName: r'status')
  AttendanceRecordDtoStatusEnum get status;
  // enum statusEnum {  PRESENT,  HALF_DAY,  ABSENT,  LEAVE,  WEEKOFF,  HOLIDAY,  };

  @BuiltValueField(wireName: r'workedMinutes')
  num get workedMinutes;

  @BuiltValueField(wireName: r'missedCheckOut')
  bool get missedCheckOut;

  @BuiltValueField(wireName: r'workedOnNonWorkingDay')
  bool get workedOnNonWorkingDay;

  @BuiltValueField(wireName: r'isMockLocationFlag')
  bool get isMockLocationFlag;

  @BuiltValueField(wireName: r'source')
  String get source_;

  AttendanceRecordDto._();

  factory AttendanceRecordDto([void updates(AttendanceRecordDtoBuilder b)]) = _$AttendanceRecordDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(AttendanceRecordDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<AttendanceRecordDto> get serializer => _$AttendanceRecordDtoSerializer();
}

class _$AttendanceRecordDtoSerializer implements PrimitiveSerializer<AttendanceRecordDto> {
  @override
  final Iterable<Type> types = const [AttendanceRecordDto, _$AttendanceRecordDto];

  @override
  final String wireName = r'AttendanceRecordDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    AttendanceRecordDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'id';
    yield serializers.serialize(
      object.id,
      specifiedType: const FullType(String),
    );
    yield r'userId';
    yield serializers.serialize(
      object.userId,
      specifiedType: const FullType(String),
    );
    if (object.employeeCode != null) {
      yield r'employeeCode';
      yield serializers.serialize(
        object.employeeCode,
        specifiedType: const FullType(String),
      );
    }
    if (object.employeeName != null) {
      yield r'employeeName';
      yield serializers.serialize(
        object.employeeName,
        specifiedType: const FullType(String),
      );
    }
    if (object.departmentName != null) {
      yield r'departmentName';
      yield serializers.serialize(
        object.departmentName,
        specifiedType: const FullType.nullable(String),
      );
    }
    yield r'date';
    yield serializers.serialize(
      object.date,
      specifiedType: const FullType(String),
    );
    if (object.checkInAt != null) {
      yield r'checkInAt';
      yield serializers.serialize(
        object.checkInAt,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.checkInLocationName != null) {
      yield r'checkInLocationName';
      yield serializers.serialize(
        object.checkInLocationName,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.checkInDistanceM != null) {
      yield r'checkInDistanceM';
      yield serializers.serialize(
        object.checkInDistanceM,
        specifiedType: const FullType.nullable(num),
      );
    }
    if (object.checkOutAt != null) {
      yield r'checkOutAt';
      yield serializers.serialize(
        object.checkOutAt,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.checkOutLocationName != null) {
      yield r'checkOutLocationName';
      yield serializers.serialize(
        object.checkOutLocationName,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.checkOutDistanceM != null) {
      yield r'checkOutDistanceM';
      yield serializers.serialize(
        object.checkOutDistanceM,
        specifiedType: const FullType.nullable(num),
      );
    }
    yield r'status';
    yield serializers.serialize(
      object.status,
      specifiedType: const FullType(AttendanceRecordDtoStatusEnum),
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
    yield r'isMockLocationFlag';
    yield serializers.serialize(
      object.isMockLocationFlag,
      specifiedType: const FullType(bool),
    );
    yield r'source';
    yield serializers.serialize(
      object.source_,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    AttendanceRecordDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required AttendanceRecordDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.id = valueDes;
          break;
        case r'userId':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.userId = valueDes;
          break;
        case r'employeeCode':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.employeeCode = valueDes;
          break;
        case r'employeeName':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.employeeName = valueDes;
          break;
        case r'departmentName':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.departmentName = valueDes;
          break;
        case r'date':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.date = valueDes;
          break;
        case r'checkInAt':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.checkInAt = valueDes;
          break;
        case r'checkInLocationName':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.checkInLocationName = valueDes;
          break;
        case r'checkInDistanceM':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.checkInDistanceM = valueDes;
          break;
        case r'checkOutAt':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.checkOutAt = valueDes;
          break;
        case r'checkOutLocationName':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.checkOutLocationName = valueDes;
          break;
        case r'checkOutDistanceM':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.checkOutDistanceM = valueDes;
          break;
        case r'status':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(AttendanceRecordDtoStatusEnum),
          ) as AttendanceRecordDtoStatusEnum;
          result.status = valueDes;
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
        case r'isMockLocationFlag':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(bool),
          ) as bool;
          result.isMockLocationFlag = valueDes;
          break;
        case r'source':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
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
  AttendanceRecordDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = AttendanceRecordDtoBuilder();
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


class AttendanceRecordDtoStatusEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'PRESENT')
  static const AttendanceRecordDtoStatusEnum PRESENT = _$attendanceRecordDtoStatusEnum_PRESENT;
  @BuiltValueEnumConst(wireName: r'HALF_DAY')
  static const AttendanceRecordDtoStatusEnum HALF_DAY = _$attendanceRecordDtoStatusEnum_HALF_DAY;
  @BuiltValueEnumConst(wireName: r'ABSENT')
  static const AttendanceRecordDtoStatusEnum ABSENT = _$attendanceRecordDtoStatusEnum_ABSENT;
  @BuiltValueEnumConst(wireName: r'LEAVE')
  static const AttendanceRecordDtoStatusEnum LEAVE = _$attendanceRecordDtoStatusEnum_LEAVE;
  @BuiltValueEnumConst(wireName: r'WEEKOFF')
  static const AttendanceRecordDtoStatusEnum WEEKOFF = _$attendanceRecordDtoStatusEnum_WEEKOFF;
  @BuiltValueEnumConst(wireName: r'HOLIDAY')
  static const AttendanceRecordDtoStatusEnum HOLIDAY = _$attendanceRecordDtoStatusEnum_HOLIDAY;

  static Serializer<AttendanceRecordDtoStatusEnum> get serializer => _$attendanceRecordDtoStatusEnumSerializer;

  const AttendanceRecordDtoStatusEnum._(String name): super(name);

  static BuiltSet<AttendanceRecordDtoStatusEnum> get values => _$attendanceRecordDtoStatusEnumValues;
  static AttendanceRecordDtoStatusEnum valueOf(String name) => _$attendanceRecordDtoStatusEnumValueOf(name);
}

