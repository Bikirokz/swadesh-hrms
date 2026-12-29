// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'login_user_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$LoginUserDto extends LoginUserDto {
  @override
  final String id;
  @override
  final String employeeCode;
  @override
  final String name;
  @override
  final String role;

  factory _$LoginUserDto([void Function(LoginUserDtoBuilder)? updates]) =>
      (new LoginUserDtoBuilder()..update(updates))._build();

  _$LoginUserDto._(
      {required this.id,
      required this.employeeCode,
      required this.name,
      required this.role})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(id, r'LoginUserDto', 'id');
    BuiltValueNullFieldError.checkNotNull(
        employeeCode, r'LoginUserDto', 'employeeCode');
    BuiltValueNullFieldError.checkNotNull(name, r'LoginUserDto', 'name');
    BuiltValueNullFieldError.checkNotNull(role, r'LoginUserDto', 'role');
  }

  @override
  LoginUserDto rebuild(void Function(LoginUserDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  LoginUserDtoBuilder toBuilder() => new LoginUserDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is LoginUserDto &&
        id == other.id &&
        employeeCode == other.employeeCode &&
        name == other.name &&
        role == other.role;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, id.hashCode);
    _$hash = $jc(_$hash, employeeCode.hashCode);
    _$hash = $jc(_$hash, name.hashCode);
    _$hash = $jc(_$hash, role.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'LoginUserDto')
          ..add('id', id)
          ..add('employeeCode', employeeCode)
          ..add('name', name)
          ..add('role', role))
        .toString();
  }
}

class LoginUserDtoBuilder
    implements Builder<LoginUserDto, LoginUserDtoBuilder> {
  _$LoginUserDto? _$v;

  String? _id;
  String? get id => _$this._id;
  set id(String? id) => _$this._id = id;

  String? _employeeCode;
  String? get employeeCode => _$this._employeeCode;
  set employeeCode(String? employeeCode) => _$this._employeeCode = employeeCode;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  String? _role;
  String? get role => _$this._role;
  set role(String? role) => _$this._role = role;

  LoginUserDtoBuilder() {
    LoginUserDto._defaults(this);
  }

  LoginUserDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _id = $v.id;
      _employeeCode = $v.employeeCode;
      _name = $v.name;
      _role = $v.role;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(LoginUserDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$LoginUserDto;
  }

  @override
  void update(void Function(LoginUserDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  LoginUserDto build() => _build();

  _$LoginUserDto _build() {
    final _$result = _$v ??
        new _$LoginUserDto._(
            id: BuiltValueNullFieldError.checkNotNull(
                id, r'LoginUserDto', 'id'),
            employeeCode: BuiltValueNullFieldError.checkNotNull(
                employeeCode, r'LoginUserDto', 'employeeCode'),
            name: BuiltValueNullFieldError.checkNotNull(
                name, r'LoginUserDto', 'name'),
            role: BuiltValueNullFieldError.checkNotNull(
                role, r'LoginUserDto', 'role'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
