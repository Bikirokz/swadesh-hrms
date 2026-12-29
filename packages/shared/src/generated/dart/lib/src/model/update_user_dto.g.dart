// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_user_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const UpdateUserDtoRoleEnum _$updateUserDtoRoleEnum_EMPLOYEE =
    const UpdateUserDtoRoleEnum._('EMPLOYEE');
const UpdateUserDtoRoleEnum _$updateUserDtoRoleEnum_MANAGER =
    const UpdateUserDtoRoleEnum._('MANAGER');
const UpdateUserDtoRoleEnum _$updateUserDtoRoleEnum_HR =
    const UpdateUserDtoRoleEnum._('HR');
const UpdateUserDtoRoleEnum _$updateUserDtoRoleEnum_ADMIN =
    const UpdateUserDtoRoleEnum._('ADMIN');

UpdateUserDtoRoleEnum _$updateUserDtoRoleEnumValueOf(String name) {
  switch (name) {
    case 'EMPLOYEE':
      return _$updateUserDtoRoleEnum_EMPLOYEE;
    case 'MANAGER':
      return _$updateUserDtoRoleEnum_MANAGER;
    case 'HR':
      return _$updateUserDtoRoleEnum_HR;
    case 'ADMIN':
      return _$updateUserDtoRoleEnum_ADMIN;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<UpdateUserDtoRoleEnum> _$updateUserDtoRoleEnumValues =
    new BuiltSet<UpdateUserDtoRoleEnum>(const <UpdateUserDtoRoleEnum>[
  _$updateUserDtoRoleEnum_EMPLOYEE,
  _$updateUserDtoRoleEnum_MANAGER,
  _$updateUserDtoRoleEnum_HR,
  _$updateUserDtoRoleEnum_ADMIN,
]);

const UpdateUserDtoDefaultWeeklyOffDayEnum
    _$updateUserDtoDefaultWeeklyOffDayEnum_MONDAY =
    const UpdateUserDtoDefaultWeeklyOffDayEnum._('MONDAY');
const UpdateUserDtoDefaultWeeklyOffDayEnum
    _$updateUserDtoDefaultWeeklyOffDayEnum_TUESDAY =
    const UpdateUserDtoDefaultWeeklyOffDayEnum._('TUESDAY');
const UpdateUserDtoDefaultWeeklyOffDayEnum
    _$updateUserDtoDefaultWeeklyOffDayEnum_WEDNESDAY =
    const UpdateUserDtoDefaultWeeklyOffDayEnum._('WEDNESDAY');
const UpdateUserDtoDefaultWeeklyOffDayEnum
    _$updateUserDtoDefaultWeeklyOffDayEnum_THURSDAY =
    const UpdateUserDtoDefaultWeeklyOffDayEnum._('THURSDAY');
const UpdateUserDtoDefaultWeeklyOffDayEnum
    _$updateUserDtoDefaultWeeklyOffDayEnum_FRIDAY =
    const UpdateUserDtoDefaultWeeklyOffDayEnum._('FRIDAY');
const UpdateUserDtoDefaultWeeklyOffDayEnum
    _$updateUserDtoDefaultWeeklyOffDayEnum_SATURDAY =
    const UpdateUserDtoDefaultWeeklyOffDayEnum._('SATURDAY');
const UpdateUserDtoDefaultWeeklyOffDayEnum
    _$updateUserDtoDefaultWeeklyOffDayEnum_SUNDAY =
    const UpdateUserDtoDefaultWeeklyOffDayEnum._('SUNDAY');

UpdateUserDtoDefaultWeeklyOffDayEnum
    _$updateUserDtoDefaultWeeklyOffDayEnumValueOf(String name) {
  switch (name) {
    case 'MONDAY':
      return _$updateUserDtoDefaultWeeklyOffDayEnum_MONDAY;
    case 'TUESDAY':
      return _$updateUserDtoDefaultWeeklyOffDayEnum_TUESDAY;
    case 'WEDNESDAY':
      return _$updateUserDtoDefaultWeeklyOffDayEnum_WEDNESDAY;
    case 'THURSDAY':
      return _$updateUserDtoDefaultWeeklyOffDayEnum_THURSDAY;
    case 'FRIDAY':
      return _$updateUserDtoDefaultWeeklyOffDayEnum_FRIDAY;
    case 'SATURDAY':
      return _$updateUserDtoDefaultWeeklyOffDayEnum_SATURDAY;
    case 'SUNDAY':
      return _$updateUserDtoDefaultWeeklyOffDayEnum_SUNDAY;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<UpdateUserDtoDefaultWeeklyOffDayEnum>
    _$updateUserDtoDefaultWeeklyOffDayEnumValues = new BuiltSet<
        UpdateUserDtoDefaultWeeklyOffDayEnum>(const <UpdateUserDtoDefaultWeeklyOffDayEnum>[
  _$updateUserDtoDefaultWeeklyOffDayEnum_MONDAY,
  _$updateUserDtoDefaultWeeklyOffDayEnum_TUESDAY,
  _$updateUserDtoDefaultWeeklyOffDayEnum_WEDNESDAY,
  _$updateUserDtoDefaultWeeklyOffDayEnum_THURSDAY,
  _$updateUserDtoDefaultWeeklyOffDayEnum_FRIDAY,
  _$updateUserDtoDefaultWeeklyOffDayEnum_SATURDAY,
  _$updateUserDtoDefaultWeeklyOffDayEnum_SUNDAY,
]);

Serializer<UpdateUserDtoRoleEnum> _$updateUserDtoRoleEnumSerializer =
    new _$UpdateUserDtoRoleEnumSerializer();
Serializer<UpdateUserDtoDefaultWeeklyOffDayEnum>
    _$updateUserDtoDefaultWeeklyOffDayEnumSerializer =
    new _$UpdateUserDtoDefaultWeeklyOffDayEnumSerializer();

class _$UpdateUserDtoRoleEnumSerializer
    implements PrimitiveSerializer<UpdateUserDtoRoleEnum> {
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
  final Iterable<Type> types = const <Type>[UpdateUserDtoRoleEnum];
  @override
  final String wireName = 'UpdateUserDtoRoleEnum';

  @override
  Object serialize(Serializers serializers, UpdateUserDtoRoleEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  UpdateUserDtoRoleEnum deserialize(Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      UpdateUserDtoRoleEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$UpdateUserDtoDefaultWeeklyOffDayEnumSerializer
    implements PrimitiveSerializer<UpdateUserDtoDefaultWeeklyOffDayEnum> {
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
    UpdateUserDtoDefaultWeeklyOffDayEnum
  ];
  @override
  final String wireName = 'UpdateUserDtoDefaultWeeklyOffDayEnum';

  @override
  Object serialize(
          Serializers serializers, UpdateUserDtoDefaultWeeklyOffDayEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  UpdateUserDtoDefaultWeeklyOffDayEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      UpdateUserDtoDefaultWeeklyOffDayEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$UpdateUserDto extends UpdateUserDto {
  @override
  final String? name;
  @override
  final String? email;
  @override
  final String? phone;
  @override
  final UpdateUserDtoRoleEnum? role;
  @override
  final String? managerId;
  @override
  final String? departmentId;
  @override
  final String? designation;
  @override
  final String? primaryLocationId;
  @override
  final String? dateOfJoining;
  @override
  final String? dateOfExit;
  @override
  final String? exitReason;
  @override
  final UpdateUserDtoDefaultWeeklyOffDayEnum? defaultWeeklyOffDay;
  @override
  final String? emergencyContactName;
  @override
  final String? emergencyContactPhone;
  @override
  final String? emergencyContactRelation;

  factory _$UpdateUserDto([void Function(UpdateUserDtoBuilder)? updates]) =>
      (new UpdateUserDtoBuilder()..update(updates))._build();

  _$UpdateUserDto._(
      {this.name,
      this.email,
      this.phone,
      this.role,
      this.managerId,
      this.departmentId,
      this.designation,
      this.primaryLocationId,
      this.dateOfJoining,
      this.dateOfExit,
      this.exitReason,
      this.defaultWeeklyOffDay,
      this.emergencyContactName,
      this.emergencyContactPhone,
      this.emergencyContactRelation})
      : super._();

  @override
  UpdateUserDto rebuild(void Function(UpdateUserDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  UpdateUserDtoBuilder toBuilder() => new UpdateUserDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is UpdateUserDto &&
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
        exitReason == other.exitReason &&
        defaultWeeklyOffDay == other.defaultWeeklyOffDay &&
        emergencyContactName == other.emergencyContactName &&
        emergencyContactPhone == other.emergencyContactPhone &&
        emergencyContactRelation == other.emergencyContactRelation;
  }

  @override
  int get hashCode {
    var _$hash = 0;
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
    _$hash = $jc(_$hash, exitReason.hashCode);
    _$hash = $jc(_$hash, defaultWeeklyOffDay.hashCode);
    _$hash = $jc(_$hash, emergencyContactName.hashCode);
    _$hash = $jc(_$hash, emergencyContactPhone.hashCode);
    _$hash = $jc(_$hash, emergencyContactRelation.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'UpdateUserDto')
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
          ..add('exitReason', exitReason)
          ..add('defaultWeeklyOffDay', defaultWeeklyOffDay)
          ..add('emergencyContactName', emergencyContactName)
          ..add('emergencyContactPhone', emergencyContactPhone)
          ..add('emergencyContactRelation', emergencyContactRelation))
        .toString();
  }
}

class UpdateUserDtoBuilder
    implements Builder<UpdateUserDto, UpdateUserDtoBuilder> {
  _$UpdateUserDto? _$v;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  String? _email;
  String? get email => _$this._email;
  set email(String? email) => _$this._email = email;

  String? _phone;
  String? get phone => _$this._phone;
  set phone(String? phone) => _$this._phone = phone;

  UpdateUserDtoRoleEnum? _role;
  UpdateUserDtoRoleEnum? get role => _$this._role;
  set role(UpdateUserDtoRoleEnum? role) => _$this._role = role;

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

  String? _exitReason;
  String? get exitReason => _$this._exitReason;
  set exitReason(String? exitReason) => _$this._exitReason = exitReason;

  UpdateUserDtoDefaultWeeklyOffDayEnum? _defaultWeeklyOffDay;
  UpdateUserDtoDefaultWeeklyOffDayEnum? get defaultWeeklyOffDay =>
      _$this._defaultWeeklyOffDay;
  set defaultWeeklyOffDay(
          UpdateUserDtoDefaultWeeklyOffDayEnum? defaultWeeklyOffDay) =>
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

  UpdateUserDtoBuilder() {
    UpdateUserDto._defaults(this);
  }

  UpdateUserDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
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
      _exitReason = $v.exitReason;
      _defaultWeeklyOffDay = $v.defaultWeeklyOffDay;
      _emergencyContactName = $v.emergencyContactName;
      _emergencyContactPhone = $v.emergencyContactPhone;
      _emergencyContactRelation = $v.emergencyContactRelation;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(UpdateUserDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$UpdateUserDto;
  }

  @override
  void update(void Function(UpdateUserDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  UpdateUserDto build() => _build();

  _$UpdateUserDto _build() {
    final _$result = _$v ??
        new _$UpdateUserDto._(
            name: name,
            email: email,
            phone: phone,
            role: role,
            managerId: managerId,
            departmentId: departmentId,
            designation: designation,
            primaryLocationId: primaryLocationId,
            dateOfJoining: dateOfJoining,
            dateOfExit: dateOfExit,
            exitReason: exitReason,
            defaultWeeklyOffDay: defaultWeeklyOffDay,
            emergencyContactName: emergencyContactName,
            emergencyContactPhone: emergencyContactPhone,
            emergencyContactRelation: emergencyContactRelation);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
