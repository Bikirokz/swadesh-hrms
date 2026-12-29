// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_user_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const CreateUserDtoRoleEnum _$createUserDtoRoleEnum_EMPLOYEE =
    const CreateUserDtoRoleEnum._('EMPLOYEE');
const CreateUserDtoRoleEnum _$createUserDtoRoleEnum_MANAGER =
    const CreateUserDtoRoleEnum._('MANAGER');
const CreateUserDtoRoleEnum _$createUserDtoRoleEnum_HR =
    const CreateUserDtoRoleEnum._('HR');
const CreateUserDtoRoleEnum _$createUserDtoRoleEnum_ADMIN =
    const CreateUserDtoRoleEnum._('ADMIN');

CreateUserDtoRoleEnum _$createUserDtoRoleEnumValueOf(String name) {
  switch (name) {
    case 'EMPLOYEE':
      return _$createUserDtoRoleEnum_EMPLOYEE;
    case 'MANAGER':
      return _$createUserDtoRoleEnum_MANAGER;
    case 'HR':
      return _$createUserDtoRoleEnum_HR;
    case 'ADMIN':
      return _$createUserDtoRoleEnum_ADMIN;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<CreateUserDtoRoleEnum> _$createUserDtoRoleEnumValues =
    new BuiltSet<CreateUserDtoRoleEnum>(const <CreateUserDtoRoleEnum>[
  _$createUserDtoRoleEnum_EMPLOYEE,
  _$createUserDtoRoleEnum_MANAGER,
  _$createUserDtoRoleEnum_HR,
  _$createUserDtoRoleEnum_ADMIN,
]);

const CreateUserDtoDefaultWeeklyOffDayEnum
    _$createUserDtoDefaultWeeklyOffDayEnum_MONDAY =
    const CreateUserDtoDefaultWeeklyOffDayEnum._('MONDAY');
const CreateUserDtoDefaultWeeklyOffDayEnum
    _$createUserDtoDefaultWeeklyOffDayEnum_TUESDAY =
    const CreateUserDtoDefaultWeeklyOffDayEnum._('TUESDAY');
const CreateUserDtoDefaultWeeklyOffDayEnum
    _$createUserDtoDefaultWeeklyOffDayEnum_WEDNESDAY =
    const CreateUserDtoDefaultWeeklyOffDayEnum._('WEDNESDAY');
const CreateUserDtoDefaultWeeklyOffDayEnum
    _$createUserDtoDefaultWeeklyOffDayEnum_THURSDAY =
    const CreateUserDtoDefaultWeeklyOffDayEnum._('THURSDAY');
const CreateUserDtoDefaultWeeklyOffDayEnum
    _$createUserDtoDefaultWeeklyOffDayEnum_FRIDAY =
    const CreateUserDtoDefaultWeeklyOffDayEnum._('FRIDAY');
const CreateUserDtoDefaultWeeklyOffDayEnum
    _$createUserDtoDefaultWeeklyOffDayEnum_SATURDAY =
    const CreateUserDtoDefaultWeeklyOffDayEnum._('SATURDAY');
const CreateUserDtoDefaultWeeklyOffDayEnum
    _$createUserDtoDefaultWeeklyOffDayEnum_SUNDAY =
    const CreateUserDtoDefaultWeeklyOffDayEnum._('SUNDAY');

CreateUserDtoDefaultWeeklyOffDayEnum
    _$createUserDtoDefaultWeeklyOffDayEnumValueOf(String name) {
  switch (name) {
    case 'MONDAY':
      return _$createUserDtoDefaultWeeklyOffDayEnum_MONDAY;
    case 'TUESDAY':
      return _$createUserDtoDefaultWeeklyOffDayEnum_TUESDAY;
    case 'WEDNESDAY':
      return _$createUserDtoDefaultWeeklyOffDayEnum_WEDNESDAY;
    case 'THURSDAY':
      return _$createUserDtoDefaultWeeklyOffDayEnum_THURSDAY;
    case 'FRIDAY':
      return _$createUserDtoDefaultWeeklyOffDayEnum_FRIDAY;
    case 'SATURDAY':
      return _$createUserDtoDefaultWeeklyOffDayEnum_SATURDAY;
    case 'SUNDAY':
      return _$createUserDtoDefaultWeeklyOffDayEnum_SUNDAY;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<CreateUserDtoDefaultWeeklyOffDayEnum>
    _$createUserDtoDefaultWeeklyOffDayEnumValues = new BuiltSet<
        CreateUserDtoDefaultWeeklyOffDayEnum>(const <CreateUserDtoDefaultWeeklyOffDayEnum>[
  _$createUserDtoDefaultWeeklyOffDayEnum_MONDAY,
  _$createUserDtoDefaultWeeklyOffDayEnum_TUESDAY,
  _$createUserDtoDefaultWeeklyOffDayEnum_WEDNESDAY,
  _$createUserDtoDefaultWeeklyOffDayEnum_THURSDAY,
  _$createUserDtoDefaultWeeklyOffDayEnum_FRIDAY,
  _$createUserDtoDefaultWeeklyOffDayEnum_SATURDAY,
  _$createUserDtoDefaultWeeklyOffDayEnum_SUNDAY,
]);

Serializer<CreateUserDtoRoleEnum> _$createUserDtoRoleEnumSerializer =
    new _$CreateUserDtoRoleEnumSerializer();
Serializer<CreateUserDtoDefaultWeeklyOffDayEnum>
    _$createUserDtoDefaultWeeklyOffDayEnumSerializer =
    new _$CreateUserDtoDefaultWeeklyOffDayEnumSerializer();

class _$CreateUserDtoRoleEnumSerializer
    implements PrimitiveSerializer<CreateUserDtoRoleEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'EMPLOYEE': 'EMPLOYEE',
    'MANAGER': 'MANAGER',
    'HR': 'HR',
    'ADMIN': 'ADMIN',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'EMPLOYEE': 'EMPLOYEE',
    'MANAGER': 'MANAGER',
    'HR': 'HR',
    'ADMIN': 'ADMIN',
  };

  @override
  final Iterable<Type> types = const <Type>[CreateUserDtoRoleEnum];
  @override
  final String wireName = 'CreateUserDtoRoleEnum';

  @override
  Object serialize(Serializers serializers, CreateUserDtoRoleEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  CreateUserDtoRoleEnum deserialize(Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      CreateUserDtoRoleEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$CreateUserDtoDefaultWeeklyOffDayEnumSerializer
    implements PrimitiveSerializer<CreateUserDtoDefaultWeeklyOffDayEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'MONDAY': 'MONDAY',
    'TUESDAY': 'TUESDAY',
    'WEDNESDAY': 'WEDNESDAY',
    'THURSDAY': 'THURSDAY',
    'FRIDAY': 'FRIDAY',
    'SATURDAY': 'SATURDAY',
    'SUNDAY': 'SUNDAY',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'MONDAY': 'MONDAY',
    'TUESDAY': 'TUESDAY',
    'WEDNESDAY': 'WEDNESDAY',
    'THURSDAY': 'THURSDAY',
    'FRIDAY': 'FRIDAY',
    'SATURDAY': 'SATURDAY',
    'SUNDAY': 'SUNDAY',
  };

  @override
  final Iterable<Type> types = const <Type>[
    CreateUserDtoDefaultWeeklyOffDayEnum
  ];
  @override
  final String wireName = 'CreateUserDtoDefaultWeeklyOffDayEnum';

  @override
  Object serialize(
          Serializers serializers, CreateUserDtoDefaultWeeklyOffDayEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  CreateUserDtoDefaultWeeklyOffDayEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      CreateUserDtoDefaultWeeklyOffDayEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$CreateUserDto extends CreateUserDto {
  @override
  final String employeeCode;
  @override
  final String name;
  @override
  final String? email;
  @override
  final String? phone;
  @override
  final CreateUserDtoRoleEnum role;
  @override
  final String? managerId;
  @override
  final String departmentId;
  @override
  final String? designation;
  @override
  final String primaryLocationId;
  @override
  final String dateOfJoining;
  @override
  final String? dateOfExit;
  @override
  final CreateUserDtoDefaultWeeklyOffDayEnum? defaultWeeklyOffDay;
  @override
  final String? emergencyContactName;
  @override
  final String? emergencyContactPhone;
  @override
  final String? emergencyContactRelation;
  @override
  final bool? sendCredentials;

  factory _$CreateUserDto([void Function(CreateUserDtoBuilder)? updates]) =>
      (new CreateUserDtoBuilder()..update(updates))._build();

  _$CreateUserDto._(
      {required this.employeeCode,
      required this.name,
      this.email,
      this.phone,
      required this.role,
      this.managerId,
      required this.departmentId,
      this.designation,
      required this.primaryLocationId,
      required this.dateOfJoining,
      this.dateOfExit,
      this.defaultWeeklyOffDay,
      this.emergencyContactName,
      this.emergencyContactPhone,
      this.emergencyContactRelation,
      this.sendCredentials})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        employeeCode, r'CreateUserDto', 'employeeCode');
    BuiltValueNullFieldError.checkNotNull(name, r'CreateUserDto', 'name');
    BuiltValueNullFieldError.checkNotNull(role, r'CreateUserDto', 'role');
    BuiltValueNullFieldError.checkNotNull(
        departmentId, r'CreateUserDto', 'departmentId');
    BuiltValueNullFieldError.checkNotNull(
        primaryLocationId, r'CreateUserDto', 'primaryLocationId');
    BuiltValueNullFieldError.checkNotNull(
        dateOfJoining, r'CreateUserDto', 'dateOfJoining');
  }

  @override
  CreateUserDto rebuild(void Function(CreateUserDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CreateUserDtoBuilder toBuilder() => new CreateUserDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CreateUserDto &&
        employeeCode == other.employeeCode &&
        name == other.name &&
        email == other.email &&
        phone == other.phone &&
        role == other.role &&
        managerId == other.managerId &&
        departmentId == other.departmentId &&
        designation == other.designation &&
        primaryLocationId == other.primaryLocationId &&
        dateOfJoining == other.dateOfJoining &&
        dateOfExit == other.dateOfExit &&
        defaultWeeklyOffDay == other.defaultWeeklyOffDay &&
        emergencyContactName == other.emergencyContactName &&
        emergencyContactPhone == other.emergencyContactPhone &&
        emergencyContactRelation == other.emergencyContactRelation &&
        sendCredentials == other.sendCredentials;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, employeeCode.hashCode);
    _$hash = $jc(_$hash, name.hashCode);
    _$hash = $jc(_$hash, email.hashCode);
    _$hash = $jc(_$hash, phone.hashCode);
    _$hash = $jc(_$hash, role.hashCode);
    _$hash = $jc(_$hash, managerId.hashCode);
    _$hash = $jc(_$hash, departmentId.hashCode);
    _$hash = $jc(_$hash, designation.hashCode);
    _$hash = $jc(_$hash, primaryLocationId.hashCode);
    _$hash = $jc(_$hash, dateOfJoining.hashCode);
    _$hash = $jc(_$hash, dateOfExit.hashCode);
    _$hash = $jc(_$hash, defaultWeeklyOffDay.hashCode);
    _$hash = $jc(_$hash, emergencyContactName.hashCode);
    _$hash = $jc(_$hash, emergencyContactPhone.hashCode);
    _$hash = $jc(_$hash, emergencyContactRelation.hashCode);
    _$hash = $jc(_$hash, sendCredentials.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CreateUserDto')
          ..add('employeeCode', employeeCode)
          ..add('name', name)
          ..add('email', email)
          ..add('phone', phone)
          ..add('role', role)
          ..add('managerId', managerId)
          ..add('departmentId', departmentId)
          ..add('designation', designation)
          ..add('primaryLocationId', primaryLocationId)
          ..add('dateOfJoining', dateOfJoining)
          ..add('dateOfExit', dateOfExit)
          ..add('defaultWeeklyOffDay', defaultWeeklyOffDay)
          ..add('emergencyContactName', emergencyContactName)
          ..add('emergencyContactPhone', emergencyContactPhone)
          ..add('emergencyContactRelation', emergencyContactRelation)
          ..add('sendCredentials', sendCredentials))
        .toString();
  }
}

class CreateUserDtoBuilder
    implements Builder<CreateUserDto, CreateUserDtoBuilder> {
  _$CreateUserDto? _$v;

  String? _employeeCode;
  String? get employeeCode => _$this._employeeCode;
  set employeeCode(String? employeeCode) => _$this._employeeCode = employeeCode;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  String? _email;
  String? get email => _$this._email;
  set email(String? email) => _$this._email = email;

  String? _phone;
  String? get phone => _$this._phone;
  set phone(String? phone) => _$this._phone = phone;

  CreateUserDtoRoleEnum? _role;
  CreateUserDtoRoleEnum? get role => _$this._role;
  set role(CreateUserDtoRoleEnum? role) => _$this._role = role;

  String? _managerId;
  String? get managerId => _$this._managerId;
  set managerId(String? managerId) => _$this._managerId = managerId;

  String? _departmentId;
  String? get departmentId => _$this._departmentId;
  set departmentId(String? departmentId) => _$this._departmentId = departmentId;

  String? _designation;
  String? get designation => _$this._designation;
  set designation(String? designation) => _$this._designation = designation;

  String? _primaryLocationId;
  String? get primaryLocationId => _$this._primaryLocationId;
  set primaryLocationId(String? primaryLocationId) =>
      _$this._primaryLocationId = primaryLocationId;

  String? _dateOfJoining;
  String? get dateOfJoining => _$this._dateOfJoining;
  set dateOfJoining(String? dateOfJoining) =>
      _$this._dateOfJoining = dateOfJoining;

  String? _dateOfExit;
  String? get dateOfExit => _$this._dateOfExit;
  set dateOfExit(String? dateOfExit) => _$this._dateOfExit = dateOfExit;

  CreateUserDtoDefaultWeeklyOffDayEnum? _defaultWeeklyOffDay;
  CreateUserDtoDefaultWeeklyOffDayEnum? get defaultWeeklyOffDay =>
      _$this._defaultWeeklyOffDay;
  set defaultWeeklyOffDay(
          CreateUserDtoDefaultWeeklyOffDayEnum? defaultWeeklyOffDay) =>
      _$this._defaultWeeklyOffDay = defaultWeeklyOffDay;

  String? _emergencyContactName;
  String? get emergencyContactName => _$this._emergencyContactName;
  set emergencyContactName(String? emergencyContactName) =>
      _$this._emergencyContactName = emergencyContactName;

  String? _emergencyContactPhone;
  String? get emergencyContactPhone => _$this._emergencyContactPhone;
  set emergencyContactPhone(String? emergencyContactPhone) =>
      _$this._emergencyContactPhone = emergencyContactPhone;

  String? _emergencyContactRelation;
  String? get emergencyContactRelation => _$this._emergencyContactRelation;
  set emergencyContactRelation(String? emergencyContactRelation) =>
      _$this._emergencyContactRelation = emergencyContactRelation;

  bool? _sendCredentials;
  bool? get sendCredentials => _$this._sendCredentials;
  set sendCredentials(bool? sendCredentials) =>
      _$this._sendCredentials = sendCredentials;

  CreateUserDtoBuilder() {
    CreateUserDto._defaults(this);
  }

  CreateUserDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _employeeCode = $v.employeeCode;
      _name = $v.name;
      _email = $v.email;
      _phone = $v.phone;
      _role = $v.role;
      _managerId = $v.managerId;
      _departmentId = $v.departmentId;
      _designation = $v.designation;
      _primaryLocationId = $v.primaryLocationId;
      _dateOfJoining = $v.dateOfJoining;
      _dateOfExit = $v.dateOfExit;
      _defaultWeeklyOffDay = $v.defaultWeeklyOffDay;
      _emergencyContactName = $v.emergencyContactName;
      _emergencyContactPhone = $v.emergencyContactPhone;
      _emergencyContactRelation = $v.emergencyContactRelation;
      _sendCredentials = $v.sendCredentials;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CreateUserDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$CreateUserDto;
  }

  @override
  void update(void Function(CreateUserDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CreateUserDto build() => _build();

  _$CreateUserDto _build() {
    final _$result = _$v ??
        new _$CreateUserDto._(
            employeeCode: BuiltValueNullFieldError.checkNotNull(
                employeeCode, r'CreateUserDto', 'employeeCode'),
            name: BuiltValueNullFieldError.checkNotNull(
                name, r'CreateUserDto', 'name'),
            email: email,
            phone: phone,
            role: BuiltValueNullFieldError.checkNotNull(
                role, r'CreateUserDto', 'role'),
            managerId: managerId,
            departmentId: BuiltValueNullFieldError.checkNotNull(
                departmentId, r'CreateUserDto', 'departmentId'),
            designation: designation,
            primaryLocationId: BuiltValueNullFieldError.checkNotNull(
                primaryLocationId, r'CreateUserDto', 'primaryLocationId'),
            dateOfJoining: BuiltValueNullFieldError.checkNotNull(
                dateOfJoining, r'CreateUserDto', 'dateOfJoining'),
            dateOfExit: dateOfExit,
            defaultWeeklyOffDay: defaultWeeklyOffDay,
            emergencyContactName: emergencyContactName,
            emergencyContactPhone: emergencyContactPhone,
            emergencyContactRelation: emergencyContactRelation,
            sendCredentials: sendCredentials);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
