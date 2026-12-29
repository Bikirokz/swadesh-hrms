// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_department_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$UpdateDepartmentDto extends UpdateDepartmentDto {
  @override
  final String name;

  factory _$UpdateDepartmentDto(
          [void Function(UpdateDepartmentDtoBuilder)? updates]) =>
      (new UpdateDepartmentDtoBuilder()..update(updates))._build();

  _$UpdateDepartmentDto._({required this.name}) : super._() {
    BuiltValueNullFieldError.checkNotNull(name, r'UpdateDepartmentDto', 'name');
  }

  @override
  UpdateDepartmentDto rebuild(
          void Function(UpdateDepartmentDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  UpdateDepartmentDtoBuilder toBuilder() =>
      new UpdateDepartmentDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is UpdateDepartmentDto && name == other.name;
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
    return (newBuiltValueToStringHelper(r'UpdateDepartmentDto')
          ..add('name', name))
        .toString();
  }
}

class UpdateDepartmentDtoBuilder
    implements Builder<UpdateDepartmentDto, UpdateDepartmentDtoBuilder> {
  _$UpdateDepartmentDto? _$v;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  UpdateDepartmentDtoBuilder() {
    UpdateDepartmentDto._defaults(this);
  }

  UpdateDepartmentDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _name = $v.name;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(UpdateDepartmentDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$UpdateDepartmentDto;
  }

  @override
  void update(void Function(UpdateDepartmentDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  UpdateDepartmentDto build() => _build();

  _$UpdateDepartmentDto _build() {
    final _$result = _$v ??
        new _$UpdateDepartmentDto._(
            name: BuiltValueNullFieldError.checkNotNull(
                name, r'UpdateDepartmentDto', 'name'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
