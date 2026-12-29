// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_holiday_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$UpdateHolidayDto extends UpdateHolidayDto {
  @override
  final String? date;
  @override
  final String? name;
  @override
  final String? locationId;

  factory _$UpdateHolidayDto(
          [void Function(UpdateHolidayDtoBuilder)? updates]) =>
      (new UpdateHolidayDtoBuilder()..update(updates))._build();

  _$UpdateHolidayDto._({this.date, this.name, this.locationId}) : super._();

  @override
  UpdateHolidayDto rebuild(void Function(UpdateHolidayDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  UpdateHolidayDtoBuilder toBuilder() =>
      new UpdateHolidayDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is UpdateHolidayDto &&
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
    return (newBuiltValueToStringHelper(r'UpdateHolidayDto')
          ..add('date', date)
          ..add('name', name)
          ..add('locationId', locationId))
        .toString();
  }
}

class UpdateHolidayDtoBuilder
    implements Builder<UpdateHolidayDto, UpdateHolidayDtoBuilder> {
  _$UpdateHolidayDto? _$v;

  String? _date;
  String? get date => _$this._date;
  set date(String? date) => _$this._date = date;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  String? _locationId;
  String? get locationId => _$this._locationId;
  set locationId(String? locationId) => _$this._locationId = locationId;

  UpdateHolidayDtoBuilder() {
    UpdateHolidayDto._defaults(this);
  }

  UpdateHolidayDtoBuilder get _$this {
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
  void replace(UpdateHolidayDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$UpdateHolidayDto;
  }

  @override
  void update(void Function(UpdateHolidayDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  UpdateHolidayDto build() => _build();

  _$UpdateHolidayDto _build() {
    final _$result = _$v ??
        new _$UpdateHolidayDto._(
            date: date, name: name, locationId: locationId);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
