//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'leave_detail_row_dto.g.dart';

/// LeaveDetailRowDto
///
/// Properties:
/// * [id] 
/// * [employeeCode] 
/// * [employeeName] 
/// * [departmentName] 
/// * [leaveTypeCode] 
/// * [leaveTypeName] 
/// * [isPaid] 
/// * [fromDate] 
/// * [toDate] 
/// * [isHalfDay] 
/// * [halfDaySession] 
/// * [days] 
/// * [status] 
/// * [submittedAt] 
@BuiltValue()
abstract class LeaveDetailRowDto implements Built<LeaveDetailRowDto, LeaveDetailRowDtoBuilder> {
  @BuiltValueField(wireName: r'id')
  String get id;

  @BuiltValueField(wireName: r'employeeCode')
  String get employeeCode;

  @BuiltValueField(wireName: r'employeeName')
  String get employeeName;

  @BuiltValueField(wireName: r'departmentName')
  String get departmentName;

  @BuiltValueField(wireName: r'leaveTypeCode')
  String get leaveTypeCode;

  @BuiltValueField(wireName: r'leaveTypeName')
  String get leaveTypeName;

  @BuiltValueField(wireName: r'isPaid')
  bool get isPaid;

  @BuiltValueField(wireName: r'fromDate')
  String get fromDate;

  @BuiltValueField(wireName: r'toDate')
  String get toDate;

  @BuiltValueField(wireName: r'isHalfDay')
  bool get isHalfDay;

  @BuiltValueField(wireName: r'halfDaySession')
  LeaveDetailRowDtoHalfDaySessionEnum get halfDaySession;
  // enum halfDaySessionEnum {  FIRST,  SECOND,  ,  };

  @BuiltValueField(wireName: r'days')
  String get days;

  @BuiltValueField(wireName: r'status')
  LeaveDetailRowDtoStatusEnum get status;
  // enum statusEnum {  PENDING_MANAGER,  PENDING_HR,  APPROVED,  REJECTED,  CANCELLED,  REVOKED,  };

  @BuiltValueField(wireName: r'submittedAt')
  DateTime get submittedAt;

  LeaveDetailRowDto._();

  factory LeaveDetailRowDto([void updates(LeaveDetailRowDtoBuilder b)]) = _$LeaveDetailRowDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(LeaveDetailRowDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<LeaveDetailRowDto> get serializer => _$LeaveDetailRowDtoSerializer();
}

class _$LeaveDetailRowDtoSerializer implements PrimitiveSerializer<LeaveDetailRowDto> {
  @override
  final Iterable<Type> types = const [LeaveDetailRowDto, _$LeaveDetailRowDto];

  @override
  final String wireName = r'LeaveDetailRowDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    LeaveDetailRowDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'id';
    yield serializers.serialize(
      object.id,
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
    yield r'leaveTypeCode';
    yield serializers.serialize(
      object.leaveTypeCode,
      specifiedType: const FullType(String),
    );
    yield r'leaveTypeName';
    yield serializers.serialize(
      object.leaveTypeName,
      specifiedType: const FullType(String),
    );
    yield r'isPaid';
    yield serializers.serialize(
      object.isPaid,
      specifiedType: const FullType(bool),
    );
    yield r'fromDate';
    yield serializers.serialize(
      object.fromDate,
      specifiedType: const FullType(String),
    );
    yield r'toDate';
    yield serializers.serialize(
      object.toDate,
      specifiedType: const FullType(String),
    );
    yield r'isHalfDay';
    yield serializers.serialize(
      object.isHalfDay,
      specifiedType: const FullType(bool),
    );
    yield r'halfDaySession';
    yield serializers.serialize(
      object.halfDaySession,
      specifiedType: const FullType(LeaveDetailRowDtoHalfDaySessionEnum),
    );
    yield r'days';
    yield serializers.serialize(
      object.days,
      specifiedType: const FullType(String),
    );
    yield r'status';
    yield serializers.serialize(
      object.status,
      specifiedType: const FullType(LeaveDetailRowDtoStatusEnum),
    );
    yield r'submittedAt';
    yield serializers.serialize(
      object.submittedAt,
      specifiedType: const FullType(DateTime),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    LeaveDetailRowDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required LeaveDetailRowDtoBuilder result,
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
        case r'leaveTypeCode':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.leaveTypeCode = valueDes;
          break;
        case r'leaveTypeName':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.leaveTypeName = valueDes;
          break;
        case r'isPaid':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(bool),
          ) as bool;
          result.isPaid = valueDes;
          break;
        case r'fromDate':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.fromDate = valueDes;
          break;
        case r'toDate':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.toDate = valueDes;
          break;
        case r'isHalfDay':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(bool),
          ) as bool;
          result.isHalfDay = valueDes;
          break;
        case r'halfDaySession':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(LeaveDetailRowDtoHalfDaySessionEnum),
          ) as LeaveDetailRowDtoHalfDaySessionEnum;
          result.halfDaySession = valueDes;
          break;
        case r'days':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.days = valueDes;
          break;
        case r'status':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(LeaveDetailRowDtoStatusEnum),
          ) as LeaveDetailRowDtoStatusEnum;
          result.status = valueDes;
          break;
        case r'submittedAt':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(DateTime),
          ) as DateTime;
          result.submittedAt = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  LeaveDetailRowDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = LeaveDetailRowDtoBuilder();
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


class LeaveDetailRowDtoHalfDaySessionEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'FIRST')
  static const LeaveDetailRowDtoHalfDaySessionEnum FIRST = _$leaveDetailRowDtoHalfDaySessionEnum_FIRST;
  @BuiltValueEnumConst(wireName: r'SECOND')
  static const LeaveDetailRowDtoHalfDaySessionEnum SECOND = _$leaveDetailRowDtoHalfDaySessionEnum_SECOND;
  @BuiltValueEnumConst(wireName: r'')
  static const LeaveDetailRowDtoHalfDaySessionEnum empty = _$leaveDetailRowDtoHalfDaySessionEnum_empty;

  static Serializer<LeaveDetailRowDtoHalfDaySessionEnum> get serializer => _$leaveDetailRowDtoHalfDaySessionEnumSerializer;

  const LeaveDetailRowDtoHalfDaySessionEnum._(String name): super(name);

  static BuiltSet<LeaveDetailRowDtoHalfDaySessionEnum> get values => _$leaveDetailRowDtoHalfDaySessionEnumValues;
  static LeaveDetailRowDtoHalfDaySessionEnum valueOf(String name) => _$leaveDetailRowDtoHalfDaySessionEnumValueOf(name);
}

class LeaveDetailRowDtoStatusEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'PENDING_MANAGER')
  static const LeaveDetailRowDtoStatusEnum PENDING_MANAGER = _$leaveDetailRowDtoStatusEnum_PENDING_MANAGER;
  @BuiltValueEnumConst(wireName: r'PENDING_HR')
  static const LeaveDetailRowDtoStatusEnum PENDING_HR = _$leaveDetailRowDtoStatusEnum_PENDING_HR;
  @BuiltValueEnumConst(wireName: r'APPROVED')
  static const LeaveDetailRowDtoStatusEnum APPROVED = _$leaveDetailRowDtoStatusEnum_APPROVED;
  @BuiltValueEnumConst(wireName: r'REJECTED')
  static const LeaveDetailRowDtoStatusEnum REJECTED = _$leaveDetailRowDtoStatusEnum_REJECTED;
  @BuiltValueEnumConst(wireName: r'CANCELLED')
  static const LeaveDetailRowDtoStatusEnum CANCELLED = _$leaveDetailRowDtoStatusEnum_CANCELLED;
  @BuiltValueEnumConst(wireName: r'REVOKED')
  static const LeaveDetailRowDtoStatusEnum REVOKED = _$leaveDetailRowDtoStatusEnum_REVOKED;

  static Serializer<LeaveDetailRowDtoStatusEnum> get serializer => _$leaveDetailRowDtoStatusEnumSerializer;

  const LeaveDetailRowDtoStatusEnum._(String name): super(name);

  static BuiltSet<LeaveDetailRowDtoStatusEnum> get values => _$leaveDetailRowDtoStatusEnumValues;
  static LeaveDetailRowDtoStatusEnum valueOf(String name) => _$leaveDetailRowDtoStatusEnumValueOf(name);
}

