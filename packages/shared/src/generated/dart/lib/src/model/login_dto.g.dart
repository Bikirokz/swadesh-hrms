// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'login_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const LoginDtoClientEnum _$loginDtoClientEnum_web =
    const LoginDtoClientEnum._('web');
const LoginDtoClientEnum _$loginDtoClientEnum_mobile =
    const LoginDtoClientEnum._('mobile');

LoginDtoClientEnum _$loginDtoClientEnumValueOf(String name) {
  switch (name) {
    case 'web':
      return _$loginDtoClientEnum_web;
    case 'mobile':
      return _$loginDtoClientEnum_mobile;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<LoginDtoClientEnum> _$loginDtoClientEnumValues =
    new BuiltSet<LoginDtoClientEnum>(const <LoginDtoClientEnum>[
  _$loginDtoClientEnum_web,
  _$loginDtoClientEnum_mobile,
]);

Serializer<LoginDtoClientEnum> _$loginDtoClientEnumSerializer =
    new _$LoginDtoClientEnumSerializer();

class _$LoginDtoClientEnumSerializer
    implements PrimitiveSerializer<LoginDtoClientEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'web': 'web',
    'mobile': 'mobile',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'web': 'web',
    'mobile': 'mobile',
  };

  @override
  final Iterable<Type> types = const <Type>[LoginDtoClientEnum];
  @override
  final String wireName = 'LoginDtoClientEnum';

  @override
  Object serialize(Serializers serializers, LoginDtoClientEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  LoginDtoClientEnum deserialize(Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      LoginDtoClientEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$LoginDto extends LoginDto {
  @override
  final String employeeCode;
  @override
  final String password;
  @override
  final LoginDtoClientEnum? client;
  @override
  final String? deviceId;

  factory _$LoginDto([void Function(LoginDtoBuilder)? updates]) =>
      (new LoginDtoBuilder()..update(updates))._build();

  _$LoginDto._(
      {required this.employeeCode,
      required this.password,
      this.client,
      this.deviceId})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        employeeCode, r'LoginDto', 'employeeCode');
    BuiltValueNullFieldError.checkNotNull(password, r'LoginDto', 'password');
  }

  @override
  LoginDto rebuild(void Function(LoginDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  LoginDtoBuilder toBuilder() => new LoginDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is LoginDto &&
        employeeCode == other.employeeCode &&
        password == other.password &&
        client == other.client &&
        deviceId == other.deviceId;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, employeeCode.hashCode);
    _$hash = $jc(_$hash, password.hashCode);
    _$hash = $jc(_$hash, client.hashCode);
    _$hash = $jc(_$hash, deviceId.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'LoginDto')
          ..add('employeeCode', employeeCode)
          ..add('password', password)
          ..add('client', client)
          ..add('deviceId', deviceId))
        .toString();
  }
}

class LoginDtoBuilder implements Builder<LoginDto, LoginDtoBuilder> {
  _$LoginDto? _$v;

  String? _employeeCode;
  String? get employeeCode => _$this._employeeCode;
  set employeeCode(String? employeeCode) => _$this._employeeCode = employeeCode;

  String? _password;
  String? get password => _$this._password;
  set password(String? password) => _$this._password = password;

  LoginDtoClientEnum? _client;
  LoginDtoClientEnum? get client => _$this._client;
  set client(LoginDtoClientEnum? client) => _$this._client = client;

  String? _deviceId;
  String? get deviceId => _$this._deviceId;
  set deviceId(String? deviceId) => _$this._deviceId = deviceId;

  LoginDtoBuilder() {
    LoginDto._defaults(this);
  }

  LoginDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _employeeCode = $v.employeeCode;
      _password = $v.password;
      _client = $v.client;
      _deviceId = $v.deviceId;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(LoginDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$LoginDto;
  }

  @override
  void update(void Function(LoginDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  LoginDto build() => _build();

  _$LoginDto _build() {
    final _$result = _$v ??
        new _$LoginDto._(
            employeeCode: BuiltValueNullFieldError.checkNotNull(
                employeeCode, r'LoginDto', 'employeeCode'),
            password: BuiltValueNullFieldError.checkNotNull(
                password, r'LoginDto', 'password'),
            client: client,
            deviceId: deviceId);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
