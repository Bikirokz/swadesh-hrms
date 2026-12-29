// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_department_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CreateDepartmentDto extends CreateDepartmentDto {
  @override
  final String name;

  factory _$CreateDepartmentDto(
          [void Function(CreateDepartmentDtoBuilder)? updates]) =>
      (new CreateDepartmentDtoBuilder()..update(updates))._build();

  _$CreateDepartmentDto._({required this.name}) : super._() {
    BuiltValueNullFieldError.checkNotNull(name, r'CreateDepartmentDto', 'name');
  }

  @override
  CreateDepartmentDto rebuild(
          void Function(CreateDepartmentDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CreateDepartmentDtoBuilder toBuilder() =>
      new CreateDepartmentDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CreateDepartmentDto && name == other.name;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, name.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CreateDepartmentDto')
          ..add('name', name))
        .toString();
  }
}

class CreateDepartmentDtoBuilder
    implements Builder<CreateDepartmentDto, CreateDepartmentDtoBuilder> {
  _$CreateDepartmentDto? _$v;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  CreateDepartmentDtoBuilder() {
    CreateDepartmentDto._defaults(this);
  }

  CreateDepartmentDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _name = $v.name;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CreateDepartmentDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$CreateDepartmentDto;
  }

  @override
  void update(void Function(CreateDepartmentDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CreateDepartmentDto build() => _build();

  _$CreateDepartmentDto _build() {
    final _$result = _$v ??
        new _$CreateDepartmentDto._(
            name: BuiltValueNullFieldError.checkNotNull(
                name, r'CreateDepartmentDto', 'name'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
