// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_payroll_run_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CreatePayrollRunDto extends CreatePayrollRunDto {
  @override
  final num month;
  @override
  final num year;

  factory _$CreatePayrollRunDto(
          [void Function(CreatePayrollRunDtoBuilder)? updates]) =>
      (new CreatePayrollRunDtoBuilder()..update(updates))._build();

  _$CreatePayrollRunDto._({required this.month, required this.year})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        month, r'CreatePayrollRunDto', 'month');
    BuiltValueNullFieldError.checkNotNull(year, r'CreatePayrollRunDto', 'year');
  }

  @override
  CreatePayrollRunDto rebuild(
          void Function(CreatePayrollRunDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CreatePayrollRunDtoBuilder toBuilder() =>
      new CreatePayrollRunDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CreatePayrollRunDto &&
        month == other.month &&
        year == other.year;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, month.hashCode);
    _$hash = $jc(_$hash, year.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CreatePayrollRunDto')
          ..add('month', month)
          ..add('year', year))
        .toString();
  }
}

class CreatePayrollRunDtoBuilder
    implements Builder<CreatePayrollRunDto, CreatePayrollRunDtoBuilder> {
  _$CreatePayrollRunDto? _$v;

  num? _month;
  num? get month => _$this._month;
  set month(num? month) => _$this._month = month;

  num? _year;
  num? get year => _$this._year;
  set year(num? year) => _$this._year = year;

  CreatePayrollRunDtoBuilder() {
    CreatePayrollRunDto._defaults(this);
  }

  CreatePayrollRunDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _month = $v.month;
      _year = $v.year;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CreatePayrollRunDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$CreatePayrollRunDto;
  }

  @override
  void update(void Function(CreatePayrollRunDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CreatePayrollRunDto build() => _build();

  _$CreatePayrollRunDto _build() {
    final _$result = _$v ??
        new _$CreatePayrollRunDto._(
            month: BuiltValueNullFieldError.checkNotNull(
                month, r'CreatePayrollRunDto', 'month'),
            year: BuiltValueNullFieldError.checkNotNull(
                year, r'CreatePayrollRunDto', 'year'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
