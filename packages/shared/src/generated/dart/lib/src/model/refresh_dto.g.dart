// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'refresh_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const RefreshDtoClientEnum _$refreshDtoClientEnum_web =
    const RefreshDtoClientEnum._('web');
const RefreshDtoClientEnum _$refreshDtoClientEnum_mobile =
    const RefreshDtoClientEnum._('mobile');

RefreshDtoClientEnum _$refreshDtoClientEnumValueOf(String name) {
  switch (name) {
    case 'web':
      return _$refreshDtoClientEnum_web;
    case 'mobile':
      return _$refreshDtoClientEnum_mobile;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<RefreshDtoClientEnum> _$refreshDtoClientEnumValues =
    new BuiltSet<RefreshDtoClientEnum>(const <RefreshDtoClientEnum>[
  _$refreshDtoClientEnum_web,
  _$refreshDtoClientEnum_mobile,
]);

Serializer<RefreshDtoClientEnum> _$refreshDtoClientEnumSerializer =
    new _$RefreshDtoClientEnumSerializer();

class _$RefreshDtoClientEnumSerializer
    implements PrimitiveSerializer<RefreshDtoClientEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'web': 'web',
    'mobile': 'mobile',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'web': 'web',
    'mobile': 'mobile',
  };

  @override
  final Iterable<Type> types = const <Type>[RefreshDtoClientEnum];
  @override
  final String wireName = 'RefreshDtoClientEnum';

  @override
  Object serialize(Serializers serializers, RefreshDtoClientEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  RefreshDtoClientEnum deserialize(Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      RefreshDtoClientEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$RefreshDto extends RefreshDto {
  @override
  final String? refreshToken;
  @override
  final RefreshDtoClientEnum? client;

  factory _$RefreshDto([void Function(RefreshDtoBuilder)? updates]) =>
      (new RefreshDtoBuilder()..update(updates))._build();

  _$RefreshDto._({this.refreshToken, this.client}) : super._();

  @override
  RefreshDto rebuild(void Function(RefreshDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  RefreshDtoBuilder toBuilder() => new RefreshDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is RefreshDto &&
        refreshToken == other.refreshToken &&
        client == other.client;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, refreshToken.hashCode);
    _$hash = $jc(_$hash, client.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'RefreshDto')
          ..add('refreshToken', refreshToken)
          ..add('client', client))
        .toString();
  }
}

class RefreshDtoBuilder implements Builder<RefreshDto, RefreshDtoBuilder> {
  _$RefreshDto? _$v;

  String? _refreshToken;
  String? get refreshToken => _$this._refreshToken;
  set refreshToken(String? refreshToken) => _$this._refreshToken = refreshToken;

  RefreshDtoClientEnum? _client;
  RefreshDtoClientEnum? get client => _$this._client;
  set client(RefreshDtoClientEnum? client) => _$this._client = client;

  RefreshDtoBuilder() {
    RefreshDto._defaults(this);
  }

  RefreshDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _refreshToken = $v.refreshToken;
      _client = $v.client;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(RefreshDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$RefreshDto;
  }

  @override
  void update(void Function(RefreshDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  RefreshDto build() => _build();

  _$RefreshDto _build() {
    final _$result =
        _$v ?? new _$RefreshDto._(refreshToken: refreshToken, client: client);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
