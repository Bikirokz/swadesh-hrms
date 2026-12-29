// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'department_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$DepartmentResponseDto extends DepartmentResponseDto {
  @override
  final String id;
  @override
  final String name;
  @override
  final String createdAt;
  @override
  final String updatedAt;

  factory _$DepartmentResponseDto(
          [void Function(DepartmentResponseDtoBuilder)? updates]) =>
      (new DepartmentResponseDtoBuilder()..update(updates))._build();

  _$DepartmentResponseDto._(
      {required this.id,
      required this.name,
      required this.createdAt,
      required this.updatedAt})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(id, r'DepartmentResponseDto', 'id');
    BuiltValueNullFieldError.checkNotNull(
        name, r'DepartmentResponseDto', 'name');
    BuiltValueNullFieldError.checkNotNull(
        createdAt, r'DepartmentResponseDto', 'createdAt');
    BuiltValueNullFieldError.checkNotNull(
        updatedAt, r'DepartmentResponseDto', 'updatedAt');
  }

  @override
  DepartmentResponseDto rebuild(
          void Function(DepartmentResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  DepartmentResponseDtoBuilder toBuilder() =>
      new DepartmentResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is DepartmentResponseDto &&
        id == other.id &&
        name == other.name &&
        createdAt == other.createdAt &&
        updatedAt == other.updatedAt;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, id.hashCode);
    _$hash = $jc(_$hash, name.hashCode);
    _$hash = $jc(_$hash, createdAt.hashCode);
    _$hash = $jc(_$hash, updatedAt.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'DepartmentResponseDto')
          ..add('id', id)
          ..add('name', name)
          ..add('createdAt', createdAt)
          ..add('updatedAt', updatedAt))
        .toString();
  }
}

class DepartmentResponseDtoBuilder
    implements Builder<DepartmentResponseDto, DepartmentResponseDtoBuilder> {
  _$DepartmentResponseDto? _$v;

  String? _id;
  String? get id => _$this._id;
  set id(String? id) => _$this._id = id;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  String? _createdAt;
  String? get createdAt => _$this._createdAt;
  set createdAt(String? createdAt) => _$this._createdAt = createdAt;

  String? _updatedAt;
  String? get updatedAt => _$this._updatedAt;
  set updatedAt(String? updatedAt) => _$this._updatedAt = updatedAt;

  DepartmentResponseDtoBuilder() {
    DepartmentResponseDto._defaults(this);
  }

  DepartmentResponseDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _id = $v.id;
      _name = $v.name;
      _createdAt = $v.createdAt;
      _updatedAt = $v.updatedAt;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(DepartmentResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$DepartmentResponseDto;
  }

  @override
  void update(void Function(DepartmentResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  DepartmentResponseDto build() => _build();

  _$DepartmentResponseDto _build() {
    final _$result = _$v ??
        new _$DepartmentResponseDto._(
            id: BuiltValueNullFieldError.checkNotNull(
                id, r'DepartmentResponseDto', 'id'),
            name: BuiltValueNullFieldError.checkNotNull(
                name, r'DepartmentResponseDto', 'name'),
            createdAt: BuiltValueNullFieldError.checkNotNull(
                createdAt, r'DepartmentResponseDto', 'createdAt'),
            updatedAt: BuiltValueNullFieldError.checkNotNull(
                updatedAt, r'DepartmentResponseDto', 'updatedAt'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
