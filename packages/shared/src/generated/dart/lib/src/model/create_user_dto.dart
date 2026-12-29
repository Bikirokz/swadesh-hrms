//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'create_user_dto.g.dart';

/// CreateUserDto
///
/// Properties:
/// * [employeeCode] 
/// * [name] 
/// * [email] 
/// * [phone] 
/// * [role] 
/// * [managerId] 
/// * [departmentId] 
/// * [designation] 
/// * [primaryLocationId] 
/// * [dateOfJoining] 
/// * [dateOfExit] 
/// * [defaultWeeklyOffDay] 
/// * [emergencyContactName] 
/// * [emergencyContactPhone] 
/// * [emergencyContactRelation] 
/// * [sendCredentials] 
@BuiltValue()
abstract class CreateUserDto implements Built<CreateUserDto, CreateUserDtoBuilder> {
  @BuiltValueField(wireName: r'employee_code')
  String get employeeCode;

  @BuiltValueField(wireName: r'name')
  String get name;

  @BuiltValueField(wireName: r'email')
  String? get email;

  @BuiltValueField(wireName: r'phone')
  String? get phone;

  @BuiltValueField(wireName: r'role')
  CreateUserDtoRoleEnum get role;
  // enum roleEnum {  EMPLOYEE,  MANAGER,  HR,  ADMIN,  };

  @BuiltValueField(wireName: r'manager_id')
  String? get managerId;

  @BuiltValueField(wireName: r'department_id')
  String get departmentId;

  @BuiltValueField(wireName: r'designation')
  String? get designation;

  @BuiltValueField(wireName: r'primary_location_id')
  String get primaryLocationId;

  @BuiltValueField(wireName: r'date_of_joining')
  String get dateOfJoining;

  @BuiltValueField(wireName: r'date_of_exit')
  String? get dateOfExit;

  @BuiltValueField(wireName: r'default_weekly_off_day')
  CreateUserDtoDefaultWeeklyOffDayEnum? get defaultWeeklyOffDay;
  // enum defaultWeeklyOffDayEnum {  MONDAY,  TUESDAY,  WEDNESDAY,  THURSDAY,  FRIDAY,  SATURDAY,  SUNDAY,  };

  @BuiltValueField(wireName: r'emergency_contact_name')
  String? get emergencyContactName;

  @BuiltValueField(wireName: r'emergency_contact_phone')
  String? get emergencyContactPhone;

  @BuiltValueField(wireName: r'emergency_contact_relation')
  String? get emergencyContactRelation;

  @BuiltValueField(wireName: r'send_credentials')
  bool? get sendCredentials;

  CreateUserDto._();

  factory CreateUserDto([void updates(CreateUserDtoBuilder b)]) = _$CreateUserDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CreateUserDtoBuilder b) => b
      ..sendCredentials = false;

  @BuiltValueSerializer(custom: true)
  static Serializer<CreateUserDto> get serializer => _$CreateUserDtoSerializer();
}

class _$CreateUserDtoSerializer implements PrimitiveSerializer<CreateUserDto> {
  @override
  final Iterable<Type> types = const [CreateUserDto, _$CreateUserDto];

  @override
  final String wireName = r'CreateUserDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CreateUserDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'employee_code';
    yield serializers.serialize(
      object.employeeCode,
      specifiedType: const FullType(String),
    );
    yield r'name';
    yield serializers.serialize(
      object.name,
      specifiedType: const FullType(String),
    );
    if (object.email != null) {
      yield r'email';
      yield serializers.serialize(
        object.email,
        specifiedType: const FullType(String),
      );
    }
    if (object.phone != null) {
      yield r'phone';
      yield serializers.serialize(
        object.phone,
        specifiedType: const FullType(String),
      );
    }
    yield r'role';
    yield serializers.serialize(
      object.role,
      specifiedType: const FullType(CreateUserDtoRoleEnum),
    );
    if (object.managerId != null) {
      yield r'manager_id';
      yield serializers.serialize(
        object.managerId,
        specifiedType: const FullType(String),
      );
    }
    yield r'department_id';
    yield serializers.serialize(
      object.departmentId,
      specifiedType: const FullType(String),
    );
    if (object.designation != null) {
      yield r'designation';
      yield serializers.serialize(
        object.designation,
        specifiedType: const FullType(String),
      );
    }
    yield r'primary_location_id';
    yield serializers.serialize(
      object.primaryLocationId,
      specifiedType: const FullType(String),
    );
    yield r'date_of_joining';
    yield serializers.serialize(
      object.dateOfJoining,
      specifiedType: const FullType(String),
    );
    if (object.dateOfExit != null) {
      yield r'date_of_exit';
      yield serializers.serialize(
        object.dateOfExit,
        specifiedType: const FullType(String),
      );
    }
    if (object.defaultWeeklyOffDay != null) {
      yield r'default_weekly_off_day';
      yield serializers.serialize(
        object.defaultWeeklyOffDay,
        specifiedType: const FullType(CreateUserDtoDefaultWeeklyOffDayEnum),
      );
    }
    if (object.emergencyContactName != null) {
      yield r'emergency_contact_name';
      yield serializers.serialize(
        object.emergencyContactName,
        specifiedType: const FullType(String),
      );
    }
    if (object.emergencyContactPhone != null) {
      yield r'emergency_contact_phone';
      yield serializers.serialize(
        object.emergencyContactPhone,
        specifiedType: const FullType(String),
      );
    }
    if (object.emergencyContactRelation != null) {
      yield r'emergency_contact_relation';
      yield serializers.serialize(
        object.emergencyContactRelation,
        specifiedType: const FullType(String),
      );
    }
    if (object.sendCredentials != null) {
      yield r'send_credentials';
      yield serializers.serialize(
        object.sendCredentials,
        specifiedType: const FullType(bool),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    CreateUserDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CreateUserDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'employee_code':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.employeeCode = valueDes;
          break;
        case r'name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.name = valueDes;
          break;
        case r'email':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.email = valueDes;
          break;
        case r'phone':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.phone = valueDes;
          break;
        case r'role':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(CreateUserDtoRoleEnum),
          ) as CreateUserDtoRoleEnum;
          result.role = valueDes;
          break;
        case r'manager_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.managerId = valueDes;
          break;
        case r'department_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.departmentId = valueDes;
          break;
        case r'designation':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.designation = valueDes;
          break;
        case r'primary_location_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.primaryLocationId = valueDes;
          break;
        case r'date_of_joining':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.dateOfJoining = valueDes;
          break;
        case r'date_of_exit':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.dateOfExit = valueDes;
          break;
        case r'default_weekly_off_day':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(CreateUserDtoDefaultWeeklyOffDayEnum),
          ) as CreateUserDtoDefaultWeeklyOffDayEnum?;
          if (valueDes == null) continue;
          result.defaultWeeklyOffDay = valueDes;
          break;
        case r'emergency_contact_name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.emergencyContactName = valueDes;
          break;
        case r'emergency_contact_phone':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.emergencyContactPhone = valueDes;
          break;
        case r'emergency_contact_relation':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.emergencyContactRelation = valueDes;
          break;
        case r'send_credentials':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(bool),
          ) as bool?;
          if (valueDes == null) continue;
          result.sendCredentials = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  CreateUserDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CreateUserDtoBuilder();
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


class CreateUserDtoRoleEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'EMPLOYEE')
  static const CreateUserDtoRoleEnum EMPLOYEE = _$createUserDtoRoleEnum_EMPLOYEE;
  @BuiltValueEnumConst(wireName: r'MANAGER')
  static const CreateUserDtoRoleEnum MANAGER = _$createUserDtoRoleEnum_MANAGER;
  @BuiltValueEnumConst(wireName: r'HR')
  static const CreateUserDtoRoleEnum HR = _$createUserDtoRoleEnum_HR;
  @BuiltValueEnumConst(wireName: r'ADMIN')
  static const CreateUserDtoRoleEnum ADMIN = _$createUserDtoRoleEnum_ADMIN;

  static Serializer<CreateUserDtoRoleEnum> get serializer => _$createUserDtoRoleEnumSerializer;

  const CreateUserDtoRoleEnum._(String name): super(name);

  static BuiltSet<CreateUserDtoRoleEnum> get values => _$createUserDtoRoleEnumValues;
  static CreateUserDtoRoleEnum valueOf(String name) => _$createUserDtoRoleEnumValueOf(name);
}

class CreateUserDtoDefaultWeeklyOffDayEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'MONDAY')
  static const CreateUserDtoDefaultWeeklyOffDayEnum MONDAY = _$createUserDtoDefaultWeeklyOffDayEnum_MONDAY;
  @BuiltValueEnumConst(wireName: r'TUESDAY')
  static const CreateUserDtoDefaultWeeklyOffDayEnum TUESDAY = _$createUserDtoDefaultWeeklyOffDayEnum_TUESDAY;
  @BuiltValueEnumConst(wireName: r'WEDNESDAY')
  static const CreateUserDtoDefaultWeeklyOffDayEnum WEDNESDAY = _$createUserDtoDefaultWeeklyOffDayEnum_WEDNESDAY;
  @BuiltValueEnumConst(wireName: r'THURSDAY')
  static const CreateUserDtoDefaultWeeklyOffDayEnum THURSDAY = _$createUserDtoDefaultWeeklyOffDayEnum_THURSDAY;
  @BuiltValueEnumConst(wireName: r'FRIDAY')
  static const CreateUserDtoDefaultWeeklyOffDayEnum FRIDAY = _$createUserDtoDefaultWeeklyOffDayEnum_FRIDAY;
  @BuiltValueEnumConst(wireName: r'SATURDAY')
  static const CreateUserDtoDefaultWeeklyOffDayEnum SATURDAY = _$createUserDtoDefaultWeeklyOffDayEnum_SATURDAY;
  @BuiltValueEnumConst(wireName: r'SUNDAY')
  static const CreateUserDtoDefaultWeeklyOffDayEnum SUNDAY = _$createUserDtoDefaultWeeklyOffDayEnum_SUNDAY;

  static Serializer<CreateUserDtoDefaultWeeklyOffDayEnum> get serializer => _$createUserDtoDefaultWeeklyOffDayEnumSerializer;

  const CreateUserDtoDefaultWeeklyOffDayEnum._(String name): super(name);

  static BuiltSet<CreateUserDtoDefaultWeeklyOffDayEnum> get values => _$createUserDtoDefaultWeeklyOffDayEnumValues;
  static CreateUserDtoDefaultWeeklyOffDayEnum valueOf(String name) => _$createUserDtoDefaultWeeklyOffDayEnumValueOf(name);
}

