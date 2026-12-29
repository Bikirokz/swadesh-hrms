// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_holiday_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CreateHolidayDto extends CreateHolidayDto {
  @override
  final String date;
  @override
  final String name;
  @override
  final String? locationId;

  factory _$CreateHolidayDto(
          [void Function(CreateHolidayDtoBuilder)? updates]) =>
      (new CreateHolidayDtoBuilder()..update(updates))._build();

  _$CreateHolidayDto._(
      {required this.date, required this.name, this.locationId})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(date, r'CreateHolidayDto', 'date');
    BuiltValueNullFieldError.checkNotNull(name, r'CreateHolidayDto', 'name');
  }

  @override
  CreateHolidayDto rebuild(void Function(CreateHolidayDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CreateHolidayDtoBuilder toBuilder() =>
      new CreateHolidayDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CreateHolidayDto &&
        date == other.date &&
        name == other.name &&
        locationId == other.locationId;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, date.hashCode);
    _$hash = $jc(_$hash, name.hashCode);
    _$hash = $jc(_$hash, locationId.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CreateHolidayDto')
          ..add('date', date)
          ..add('name', name)
          ..add('locationId', locationId))
        .toString();
  }
}

class CreateHolidayDtoBuilder
    implements Builder<CreateHolidayDto, CreateHolidayDtoBuilder> {
  _$CreateHolidayDto? _$v;

  String? _date;
  String? get date => _$this._date;
  set date(String? date) => _$this._date = date;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  String? _locationId;
  String? get locationId => _$this._locationId;
  set locationId(String? locationId) => _$this._locationId = locationId;

  CreateHolidayDtoBuilder() {
    CreateHolidayDto._defaults(this);
  }

  CreateHolidayDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _date = $v.date;
      _name = $v.name;
      _locationId = $v.locationId;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CreateHolidayDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$CreateHolidayDto;
  }

  @override
  void update(void Function(CreateHolidayDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CreateHolidayDto build() => _build();

  _$CreateHolidayDto _build() {
    final _$result = _$v ??
        new _$CreateHolidayDto._(
            date: BuiltValueNullFieldError.checkNotNull(
                date, r'CreateHolidayDto', 'date'),
            name: BuiltValueNullFieldError.checkNotNull(
                name, r'CreateHolidayDto', 'name'),
            locationId: locationId);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
