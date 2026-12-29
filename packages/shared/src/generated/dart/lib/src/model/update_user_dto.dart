//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'update_user_dto.g.dart';

/// UpdateUserDto
///
/// Properties:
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
/// * [exitReason] 
/// * [defaultWeeklyOffDay] 
/// * [emergencyContactName] 
/// * [emergencyContactPhone] 
/// * [emergencyContactRelation] 
@BuiltValue()
abstract class UpdateUserDto implements Built<UpdateUserDto, UpdateUserDtoBuilder> {
  @BuiltValueField(wireName: r'name')
  String? get name;

  @BuiltValueField(wireName: r'email')
  String? get email;

  @BuiltValueField(wireName: r'phone')
  String? get phone;

  @BuiltValueField(wireName: r'role')
  UpdateUserDtoRoleEnum? get role;
  // enum roleEnum {  EMPLOYEE,  MANAGER,  HR,  ADMIN,  };

  @BuiltValueField(wireName: r'manager_id')
  String? get managerId;

  @BuiltValueField(wireName: r'department_id')
  String? get departmentId;

  @BuiltValueField(wireName: r'designation')
  String? get designation;

  @BuiltValueField(wireName: r'primary_location_id')
  String? get primaryLocationId;

  @BuiltValueField(wireName: r'date_of_joining')
  String? get dateOfJoining;

  @BuiltValueField(wireName: r'date_of_exit')
  String? get dateOfExit;

  @BuiltValueField(wireName: r'exit_reason')
  String? get exitReason;

  @BuiltValueField(wireName: r'default_weekly_off_day')
  UpdateUserDtoDefaultWeeklyOffDayEnum? get defaultWeeklyOffDay;
  // enum defaultWeeklyOffDayEnum {  MONDAY,  TUESDAY,  WEDNESDAY,  THURSDAY,  FRIDAY,  SATURDAY,  SUNDAY,  };

  @BuiltValueField(wireName: r'emergency_contact_name')
  String? get emergencyContactName;

  @BuiltValueField(wireName: r'emergency_contact_phone')
  String? get emergencyContactPhone;

  @BuiltValueField(wireName: r'emergency_contact_relation')
  String? get emergencyContactRelation;

  UpdateUserDto._();

  factory UpdateUserDto([void updates(UpdateUserDtoBuilder b)]) = _$UpdateUserDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(UpdateUserDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<UpdateUserDto> get serializer => _$UpdateUserDtoSerializer();
}

class _$UpdateUserDtoSerializer implements PrimitiveSerializer<UpdateUserDto> {
  @override
  final Iterable<Type> types = const [UpdateUserDto, _$UpdateUserDto];

  @override
  final String wireName = r'UpdateUserDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    UpdateUserDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.name != null) {
      yield r'name';
      yield serializers.serialize(
        object.name,
        specifiedType: const FullType(String),
      );
    }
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
    if (object.role != null) {
      yield r'role';
      yield serializers.serialize(
        object.role,
        specifiedType: const FullType(UpdateUserDtoRoleEnum),
      );
    }
    if (object.managerId != null) {
      yield r'manager_id';
      yield serializers.serialize(
        object.managerId,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.departmentId != null) {
      yield r'department_id';
      yield serializers.serialize(
        object.departmentId,
        specifiedType: const FullType(String),
      );
    }
    if (object.designation != null) {
      yield r'designation';
      yield serializers.serialize(
        object.designation,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.primaryLocationId != null) {
      yield r'primary_location_id';
      yield serializers.serialize(
        object.primaryLocationId,
        specifiedType: const FullType(String),
      );
    }
    if (object.dateOfJoining != null) {
      yield r'date_of_joining';
      yield serializers.serialize(
        object.dateOfJoining,
        specifiedType: const FullType(String),
      );
    }
    if (object.dateOfExit != null) {
      yield r'date_of_exit';
      yield serializers.serialize(
        object.dateOfExit,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.exitReason != null) {
      yield r'exit_reason';
      yield serializers.serialize(
        object.exitReason,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.defaultWeeklyOffDay != null) {
      yield r'default_weekly_off_day';
      yield serializers.serialize(
        object.defaultWeeklyOffDay,
        specifiedType: const FullType.nullable(UpdateUserDtoDefaultWeeklyOffDayEnum),
      );
    }
    if (object.emergencyContactName != null) {
      yield r'emergency_contact_name';
      yield serializers.serialize(
        object.emergencyContactName,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.emergencyContactPhone != null) {
      yield r'emergency_contact_phone';
      yield serializers.serialize(
        object.emergencyContactPhone,
        specifiedType: const FullType.nullable(String),
      );
    }
    if (object.emergencyContactRelation != null) {
      yield r'emergency_contact_relation';
      yield serializers.serialize(
        object.emergencyContactRelation,
        specifiedType: const FullType.nullable(String),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    UpdateUserDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required UpdateUserDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'name':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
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
            specifiedType: const FullType.nullable(UpdateUserDtoRoleEnum),
          ) as UpdateUserDtoRoleEnum?;
          if (valueDes == null) continue;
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
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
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
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.primaryLocationId = valueDes;
          break;
        case r'date_of_joining':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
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
        case r'exit_reason':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.exitReason = valueDes;
          break;
        case r'default_weekly_off_day':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(UpdateUserDtoDefaultWeeklyOffDayEnum),
          ) as UpdateUserDtoDefaultWeeklyOffDayEnum?;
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
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  UpdateUserDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = UpdateUserDtoBuilder();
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


class UpdateUserDtoRoleEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'EMPLOYEE')
  static const UpdateUserDtoRoleEnum EMPLOYEE = _$updateUserDtoRoleEnum_EMPLOYEE;
  @BuiltValueEnumConst(wireName: r'MANAGER')
  static const UpdateUserDtoRoleEnum MANAGER = _$updateUserDtoRoleEnum_MANAGER;
  @BuiltValueEnumConst(wireName: r'HR')
  static const UpdateUserDtoRoleEnum HR = _$updateUserDtoRoleEnum_HR;
  @BuiltValueEnumConst(wireName: r'ADMIN')
  static const UpdateUserDtoRoleEnum ADMIN = _$updateUserDtoRoleEnum_ADMIN;

  static Serializer<UpdateUserDtoRoleEnum> get serializer => _$updateUserDtoRoleEnumSerializer;

  const UpdateUserDtoRoleEnum._(String name): super(name);

  static BuiltSet<UpdateUserDtoRoleEnum> get values => _$updateUserDtoRoleEnumValues;
  static UpdateUserDtoRoleEnum valueOf(String name) => _$updateUserDtoRoleEnumValueOf(name);
}

class UpdateUserDtoDefaultWeeklyOffDayEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'MONDAY')
  static const UpdateUserDtoDefaultWeeklyOffDayEnum MONDAY = _$updateUserDtoDefaultWeeklyOffDayEnum_MONDAY;
  @BuiltValueEnumConst(wireName: r'TUESDAY')
  static const UpdateUserDtoDefaultWeeklyOffDayEnum TUESDAY = _$updateUserDtoDefaultWeeklyOffDayEnum_TUESDAY;
  @BuiltValueEnumConst(wireName: r'WEDNESDAY')
  static const UpdateUserDtoDefaultWeeklyOffDayEnum WEDNESDAY = _$updateUserDtoDefaultWeeklyOffDayEnum_WEDNESDAY;
  @BuiltValueEnumConst(wireName: r'THURSDAY')
  static const UpdateUserDtoDefaultWeeklyOffDayEnum THURSDAY = _$updateUserDtoDefaultWeeklyOffDayEnum_THURSDAY;
  @BuiltValueEnumConst(wireName: r'FRIDAY')
  static const UpdateUserDtoDefaultWeeklyOffDayEnum FRIDAY = _$updateUserDtoDefaultWeeklyOffDayEnum_FRIDAY;
  @BuiltValueEnumConst(wireName: r'SATURDAY')
  static const UpdateUserDtoDefaultWeeklyOffDayEnum SATURDAY = _$updateUserDtoDefaultWeeklyOffDayEnum_SATURDAY;
  @BuiltValueEnumConst(wireName: r'SUNDAY')
  static const UpdateUserDtoDefaultWeeklyOffDayEnum SUNDAY = _$updateUserDtoDefaultWeeklyOffDayEnum_SUNDAY;

  static Serializer<UpdateUserDtoDefaultWeeklyOffDayEnum> get serializer => _$updateUserDtoDefaultWeeklyOffDayEnumSerializer;

  const UpdateUserDtoDefaultWeeklyOffDayEnum._(String name): super(name);

  static BuiltSet<UpdateUserDtoDefaultWeeklyOffDayEnum> get values => _$updateUserDtoDefaultWeeklyOffDayEnumValues;
  static UpdateUserDtoDefaultWeeklyOffDayEnum valueOf(String name) => _$updateUserDtoDefaultWeeklyOffDayEnumValueOf(name);
}

