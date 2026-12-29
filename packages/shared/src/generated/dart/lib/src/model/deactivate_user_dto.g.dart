// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'deactivate_user_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$DeactivateUserDto extends DeactivateUserDto {
  @override
  final String? dateOfExit;
  @override
  final String? exitReason;

  factory _$DeactivateUserDto(
          [void Function(DeactivateUserDtoBuilder)? updates]) =>
      (new DeactivateUserDtoBuilder()..update(updates))._build();

  _$DeactivateUserDto._({this.dateOfExit, this.exitReason}) : super._();

  @override
  DeactivateUserDto rebuild(void Function(DeactivateUserDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  DeactivateUserDtoBuilder toBuilder() =>
      new DeactivateUserDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is DeactivateUserDto &&
        dateOfExit == other.dateOfExit &&
        exitReason == other.exitReason;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, dateOfExit.hashCode);
    _$hash = $jc(_$hash, exitReason.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'DeactivateUserDto')
          ..add('dateOfExit', dateOfExit)
          ..add('exitReason', exitReason))
        .toString();
  }
}

class DeactivateUserDtoBuilder
    implements Builder<DeactivateUserDto, DeactivateUserDtoBuilder> {
  _$DeactivateUserDto? _$v;

  String? _dateOfExit;
  String? get dateOfExit => _$this._dateOfExit;
  set dateOfExit(String? dateOfExit) => _$this._dateOfExit = dateOfExit;

  String? _exitReason;
  String? get exitReason => _$this._exitReason;
  set exitReason(String? exitReason) => _$this._exitReason = exitReason;

  DeactivateUserDtoBuilder() {
    DeactivateUserDto._defaults(this);
  }

  DeactivateUserDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _dateOfExit = $v.dateOfExit;
      _exitReason = $v.exitReason;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(DeactivateUserDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$DeactivateUserDto;
  }

  @override
  void update(void Function(DeactivateUserDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  DeactivateUserDto build() => _build();

  _$DeactivateUserDto _build() {
    final _$result = _$v ??
        new _$DeactivateUserDto._(
            dateOfExit: dateOfExit, exitReason: exitReason);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
