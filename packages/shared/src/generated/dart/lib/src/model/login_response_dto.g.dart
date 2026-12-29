// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'login_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$LoginResponseDto extends LoginResponseDto {
  @override
  final String accessToken;
  @override
  final String tokenType;
  @override
  final num expiresIn;
  @override
  final String? refreshToken;
  @override
  final String? csrfToken;
  @override
  final bool mustChangePassword;
  @override
  final bool locationConsentRequired;
  @override
  final LoginUserDto user;

  factory _$LoginResponseDto(
          [void Function(LoginResponseDtoBuilder)? updates]) =>
      (new LoginResponseDtoBuilder()..update(updates))._build();

  _$LoginResponseDto._(
      {required this.accessToken,
      required this.tokenType,
      required this.expiresIn,
      this.refreshToken,
      this.csrfToken,
      required this.mustChangePassword,
      required this.locationConsentRequired,
      required this.user})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        accessToken, r'LoginResponseDto', 'accessToken');
    BuiltValueNullFieldError.checkNotNull(
        tokenType, r'LoginResponseDto', 'tokenType');
    BuiltValueNullFieldError.checkNotNull(
        expiresIn, r'LoginResponseDto', 'expiresIn');
    BuiltValueNullFieldError.checkNotNull(
        mustChangePassword, r'LoginResponseDto', 'mustChangePassword');
    BuiltValueNullFieldError.checkNotNull(locationConsentRequired,
        r'LoginResponseDto', 'locationConsentRequired');
    BuiltValueNullFieldError.checkNotNull(user, r'LoginResponseDto', 'user');
  }

  @override
  LoginResponseDto rebuild(void Function(LoginResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  LoginResponseDtoBuilder toBuilder() =>
      new LoginResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is LoginResponseDto &&
        accessToken == other.accessToken &&
        tokenType == other.tokenType &&
        expiresIn == other.expiresIn &&
        refreshToken == other.refreshToken &&
        csrfToken == other.csrfToken &&
        mustChangePassword == other.mustChangePassword &&
        locationConsentRequired == other.locationConsentRequired &&
        user == other.user;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, accessToken.hashCode);
    _$hash = $jc(_$hash, tokenType.hashCode);
    _$hash = $jc(_$hash, expiresIn.hashCode);
    _$hash = $jc(_$hash, refreshToken.hashCode);
    _$hash = $jc(_$hash, csrfToken.hashCode);
    _$hash = $jc(_$hash, mustChangePassword.hashCode);
    _$hash = $jc(_$hash, locationConsentRequired.hashCode);
    _$hash = $jc(_$hash, user.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'LoginResponseDto')
          ..add('accessToken', accessToken)
          ..add('tokenType', tokenType)
          ..add('expiresIn', expiresIn)
          ..add('refreshToken', refreshToken)
          ..add('csrfToken', csrfToken)
          ..add('mustChangePassword', mustChangePassword)
          ..add('locationConsentRequired', locationConsentRequired)
          ..add('user', user))
        .toString();
  }
}

class LoginResponseDtoBuilder
    implements Builder<LoginResponseDto, LoginResponseDtoBuilder> {
  _$LoginResponseDto? _$v;

  String? _accessToken;
  String? get accessToken => _$this._accessToken;
  set accessToken(String? accessToken) => _$this._accessToken = accessToken;

  String? _tokenType;
  String? get tokenType => _$this._tokenType;
  set tokenType(String? tokenType) => _$this._tokenType = tokenType;

  num? _expiresIn;
  num? get expiresIn => _$this._expiresIn;
  set expiresIn(num? expiresIn) => _$this._expiresIn = expiresIn;

  String? _refreshToken;
  String? get refreshToken => _$this._refreshToken;
  set refreshToken(String? refreshToken) => _$this._refreshToken = refreshToken;

  String? _csrfToken;
  String? get csrfToken => _$this._csrfToken;
  set csrfToken(String? csrfToken) => _$this._csrfToken = csrfToken;

  bool? _mustChangePassword;
  bool? get mustChangePassword => _$this._mustChangePassword;
  set mustChangePassword(bool? mustChangePassword) =>
      _$this._mustChangePassword = mustChangePassword;

  bool? _locationConsentRequired;
  bool? get locationConsentRequired => _$this._locationConsentRequired;
  set locationConsentRequired(bool? locationConsentRequired) =>
      _$this._locationConsentRequired = locationConsentRequired;

  LoginUserDtoBuilder? _user;
  LoginUserDtoBuilder get user => _$this._user ??= new LoginUserDtoBuilder();
  set user(LoginUserDtoBuilder? user) => _$this._user = user;

  LoginResponseDtoBuilder() {
    LoginResponseDto._defaults(this);
  }

  LoginResponseDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _accessToken = $v.accessToken;
      _tokenType = $v.tokenType;
      _expiresIn = $v.expiresIn;
      _refreshToken = $v.refreshToken;
      _csrfToken = $v.csrfToken;
      _mustChangePassword = $v.mustChangePassword;
      _locationConsentRequired = $v.locationConsentRequired;
      _user = $v.user.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(LoginResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$LoginResponseDto;
  }

  @override
  void update(void Function(LoginResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  LoginResponseDto build() => _build();

  _$LoginResponseDto _build() {
    _$LoginResponseDto _$result;
    try {
      _$result = _$v ??
          new _$LoginResponseDto._(
              accessToken: BuiltValueNullFieldError.checkNotNull(
                  accessToken, r'LoginResponseDto', 'accessToken'),
              tokenType: BuiltValueNullFieldError.checkNotNull(
                  tokenType, r'LoginResponseDto', 'tokenType'),
              expiresIn: BuiltValueNullFieldError.checkNotNull(
                  expiresIn, r'LoginResponseDto', 'expiresIn'),
              refreshToken: refreshToken,
              csrfToken: csrfToken,
              mustChangePassword: BuiltValueNullFieldError.checkNotNull(
                  mustChangePassword,
                  r'LoginResponseDto',
                  'mustChangePassword'),
              locationConsentRequired: BuiltValueNullFieldError.checkNotNull(
                  locationConsentRequired,
                  r'LoginResponseDto',
                  'locationConsentRequired'),
              user: user.build());
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'user';
        user.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'LoginResponseDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
