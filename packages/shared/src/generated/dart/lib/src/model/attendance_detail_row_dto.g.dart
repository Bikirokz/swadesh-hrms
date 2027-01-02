// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'attendance_detail_row_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const AttendanceDetailRowDtoStatusEnum
    _$attendanceDetailRowDtoStatusEnum_PRESENT =
    const AttendanceDetailRowDtoStatusEnum._('PRESENT');
const AttendanceDetailRowDtoStatusEnum
    _$attendanceDetailRowDtoStatusEnum_HALF_DAY =
    const AttendanceDetailRowDtoStatusEnum._('HALF_DAY');
const AttendanceDetailRowDtoStatusEnum
    _$attendanceDetailRowDtoStatusEnum_ABSENT =
    const AttendanceDetailRowDtoStatusEnum._('ABSENT');
const AttendanceDetailRowDtoStatusEnum
    _$attendanceDetailRowDtoStatusEnum_LEAVE =
    const AttendanceDetailRowDtoStatusEnum._('LEAVE');
const AttendanceDetailRowDtoStatusEnum
    _$attendanceDetailRowDtoStatusEnum_WEEKOFF =
    const AttendanceDetailRowDtoStatusEnum._('WEEKOFF');
const AttendanceDetailRowDtoStatusEnum
    _$attendanceDetailRowDtoStatusEnum_HOLIDAY =
    const AttendanceDetailRowDtoStatusEnum._('HOLIDAY');

AttendanceDetailRowDtoStatusEnum _$attendanceDetailRowDtoStatusEnumValueOf(
    String name) {
  switch (name) {
    case 'PRESENT':
      return _$attendanceDetailRowDtoStatusEnum_PRESENT;
    case 'HALF_DAY':
      return _$attendanceDetailRowDtoStatusEnum_HALF_DAY;
    case 'ABSENT':
      return _$attendanceDetailRowDtoStatusEnum_ABSENT;
    case 'LEAVE':
      return _$attendanceDetailRowDtoStatusEnum_LEAVE;
    case 'WEEKOFF':
      return _$attendanceDetailRowDtoStatusEnum_WEEKOFF;
    case 'HOLIDAY':
      return _$attendanceDetailRowDtoStatusEnum_HOLIDAY;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<AttendanceDetailRowDtoStatusEnum>
    _$attendanceDetailRowDtoStatusEnumValues = new BuiltSet<
        AttendanceDetailRowDtoStatusEnum>(const <AttendanceDetailRowDtoStatusEnum>[
  _$attendanceDetailRowDtoStatusEnum_PRESENT,
  _$attendanceDetailRowDtoStatusEnum_HALF_DAY,
  _$attendanceDetailRowDtoStatusEnum_ABSENT,
  _$attendanceDetailRowDtoStatusEnum_LEAVE,
  _$attendanceDetailRowDtoStatusEnum_WEEKOFF,
  _$attendanceDetailRowDtoStatusEnum_HOLIDAY,
]);

const AttendanceDetailRowDtoSource_Enum _$attendanceDetailRowDtoSourceEnum_APP =
    const AttendanceDetailRowDtoSource_Enum._('APP');
const AttendanceDetailRowDtoSource_Enum _$attendanceDetailRowDtoSourceEnum_WEB =
    const AttendanceDetailRowDtoSource_Enum._('WEB');
const AttendanceDetailRowDtoSource_Enum
    _$attendanceDetailRowDtoSourceEnum_ADMIN_CORRECTION =
    const AttendanceDetailRowDtoSource_Enum._('ADMIN_CORRECTION');

AttendanceDetailRowDtoSource_Enum _$attendanceDetailRowDtoSourceEnumValueOf(
    String name) {
  switch (name) {
    case 'APP':
      return _$attendanceDetailRowDtoSourceEnum_APP;
    case 'WEB':
      return _$attendanceDetailRowDtoSourceEnum_WEB;
    case 'ADMIN_CORRECTION':
      return _$attendanceDetailRowDtoSourceEnum_ADMIN_CORRECTION;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<AttendanceDetailRowDtoSource_Enum>
    _$attendanceDetailRowDtoSourceEnumValues = new BuiltSet<
        AttendanceDetailRowDtoSource_Enum>(const <AttendanceDetailRowDtoSource_Enum>[
  _$attendanceDetailRowDtoSourceEnum_APP,
  _$attendanceDetailRowDtoSourceEnum_WEB,
  _$attendanceDetailRowDtoSourceEnum_ADMIN_CORRECTION,
]);

Serializer<AttendanceDetailRowDtoStatusEnum>
    _$attendanceDetailRowDtoStatusEnumSerializer =
    new _$AttendanceDetailRowDtoStatusEnumSerializer();
Serializer<AttendanceDetailRowDtoSource_Enum>
    _$attendanceDetailRowDtoSourceEnumSerializer =
    new _$AttendanceDetailRowDtoSource_EnumSerializer();

class _$AttendanceDetailRowDtoStatusEnumSerializer
    implements PrimitiveSerializer<AttendanceDetailRowDtoStatusEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'PRESENT': 'PRESENT',
    'HALF_DAY': 'HALF_DAY',
    'ABSENT': 'ABSENT',
    'LEAVE': 'LEAVE',
    'WEEKOFF': 'WEEKOFF',
    'HOLIDAY': 'HOLIDAY',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'PRESENT': 'PRESENT',
    'HALF_DAY': 'HALF_DAY',
    'ABSENT': 'ABSENT',
    'LEAVE': 'LEAVE',
    'WEEKOFF': 'WEEKOFF',
    'HOLIDAY': 'HOLIDAY',
  };

  @override
  final Iterable<Type> types = const <Type>[AttendanceDetailRowDtoStatusEnum];
  @override
  final String wireName = 'AttendanceDetailRowDtoStatusEnum';

  @override
  Object serialize(
          Serializers serializers, AttendanceDetailRowDtoStatusEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  AttendanceDetailRowDtoStatusEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      AttendanceDetailRowDtoStatusEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$AttendanceDetailRowDtoSource_EnumSerializer
    implements PrimitiveSerializer<AttendanceDetailRowDtoSource_Enum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'APP': 'APP',
    'WEB': 'WEB',
    'ADMIN_CORRECTION': 'ADMIN_CORRECTION',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'APP': 'APP',
    'WEB': 'WEB',
    'ADMIN_CORRECTION': 'ADMIN_CORRECTION',
  };

  @override
  final Iterable<Type> types = const <Type>[AttendanceDetailRowDtoSource_Enum];
  @override
  final String wireName = 'AttendanceDetailRowDtoSource_Enum';

  @override
  Object serialize(
          Serializers serializers, AttendanceDetailRowDtoSource_Enum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  AttendanceDetailRowDtoSource_Enum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      AttendanceDetailRowDtoSource_Enum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$AttendanceDetailRowDto extends AttendanceDetailRowDto {
  @override
  final String date;
  @override
  final String employeeCode;
  @override
  final String employeeName;
  @override
  final String departmentName;
  @override
  final AttendanceDetailRowDtoStatusEnum status;
  @override
  final String checkInAt;
  @override
  final String checkOutAt;
  @override
  final num workedMinutes;
  @override
  final bool missedCheckOut;
  @override
  final bool workedOnNonWorkingDay;
  @override
  final AttendanceDetailRowDtoSource_Enum source_;

  factory _$AttendanceDetailRowDto(
          [void Function(AttendanceDetailRowDtoBuilder)? updates]) =>
      (new AttendanceDetailRowDtoBuilder()..update(updates))._build();

  _$AttendanceDetailRowDto._(
      {required this.date,
      required this.employeeCode,
      required this.employeeName,
      required this.departmentName,
      required this.status,
      required this.checkInAt,
      required this.checkOutAt,
      required this.workedMinutes,
      required this.missedCheckOut,
      required this.workedOnNonWorkingDay,
      required this.source_})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        date, r'AttendanceDetailRowDto', 'date');
    BuiltValueNullFieldError.checkNotNull(
        employeeCode, r'AttendanceDetailRowDto', 'employeeCode');
    BuiltValueNullFieldError.checkNotNull(
        employeeName, r'AttendanceDetailRowDto', 'employeeName');
    BuiltValueNullFieldError.checkNotNull(
        departmentName, r'AttendanceDetailRowDto', 'departmentName');
    BuiltValueNullFieldError.checkNotNull(
        status, r'AttendanceDetailRowDto', 'status');
    BuiltValueNullFieldError.checkNotNull(
        checkInAt, r'AttendanceDetailRowDto', 'checkInAt');
    BuiltValueNullFieldError.checkNotNull(
        checkOutAt, r'AttendanceDetailRowDto', 'checkOutAt');
    BuiltValueNullFieldError.checkNotNull(
        workedMinutes, r'AttendanceDetailRowDto', 'workedMinutes');
    BuiltValueNullFieldError.checkNotNull(
        missedCheckOut, r'AttendanceDetailRowDto', 'missedCheckOut');
    BuiltValueNullFieldError.checkNotNull(workedOnNonWorkingDay,
        r'AttendanceDetailRowDto', 'workedOnNonWorkingDay');
    BuiltValueNullFieldError.checkNotNull(
        source_, r'AttendanceDetailRowDto', 'source_');
  }

  @override
  AttendanceDetailRowDto rebuild(
          void Function(AttendanceDetailRowDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AttendanceDetailRowDtoBuilder toBuilder() =>
      new AttendanceDetailRowDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AttendanceDetailRowDto &&
        date == other.date &&
        employeeCode == other.employeeCode &&
        employeeName == other.employeeName &&
        departmentName == other.departmentName &&
        status == other.status &&
        checkInAt == other.checkInAt &&
        checkOutAt == other.checkOutAt &&
        workedMinutes == other.workedMinutes &&
        missedCheckOut == other.missedCheckOut &&
        workedOnNonWorkingDay == other.workedOnNonWorkingDay &&
        source_ == other.source_;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, date.hashCode);
    _$hash = $jc(_$hash, employeeCode.hashCode);
    _$hash = $jc(_$hash, employeeName.hashCode);
    _$hash = $jc(_$hash, departmentName.hashCode);
    _$hash = $jc(_$hash, status.hashCode);
    _$hash = $jc(_$hash, checkInAt.hashCode);
    _$hash = $jc(_$hash, checkOutAt.hashCode);
    _$hash = $jc(_$hash, workedMinutes.hashCode);
    _$hash = $jc(_$hash, missedCheckOut.hashCode);
    _$hash = $jc(_$hash, workedOnNonWorkingDay.hashCode);
    _$hash = $jc(_$hash, source_.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'AttendanceDetailRowDto')
          ..add('date', date)
          ..add('employeeCode', employeeCode)
          ..add('employeeName', employeeName)
          ..add('departmentName', departmentName)
          ..add('status', status)
          ..add('checkInAt', checkInAt)
          ..add('checkOutAt', checkOutAt)
          ..add('workedMinutes', workedMinutes)
          ..add('missedCheckOut', missedCheckOut)
          ..add('workedOnNonWorkingDay', workedOnNonWorkingDay)
          ..add('source_', source_))
        .toString();
  }
}

class AttendanceDetailRowDtoBuilder
    implements Builder<AttendanceDetailRowDto, AttendanceDetailRowDtoBuilder> {
  _$AttendanceDetailRowDto? _$v;

  String? _date;
  String? get date => _$this._date;
  set date(String? date) => _$this._date = date;

  String? _employeeCode;
  String? get employeeCode => _$this._employeeCode;
  set employeeCode(String? employeeCode) => _$this._employeeCode = employeeCode;

  String? _employeeName;
  String? get employeeName => _$this._employeeName;
  set employeeName(String? employeeName) => _$this._employeeName = employeeName;

  String? _departmentName;
  String? get departmentName => _$this._departmentName;
  set departmentName(String? departmentName) =>
      _$this._departmentName = departmentName;

  AttendanceDetailRowDtoStatusEnum? _status;
  AttendanceDetailRowDtoStatusEnum? get status => _$this._status;
  set status(AttendanceDetailRowDtoStatusEnum? status) =>
      _$this._status = status;

  String? _checkInAt;
  String? get checkInAt => _$this._checkInAt;
  set checkInAt(String? checkInAt) => _$this._checkInAt = checkInAt;

  String? _checkOutAt;
  String? get checkOutAt => _$this._checkOutAt;
  set checkOutAt(String? checkOutAt) => _$this._checkOutAt = checkOutAt;

  num? _workedMinutes;
  num? get workedMinutes => _$this._workedMinutes;
  set workedMinutes(num? workedMinutes) =>
      _$this._workedMinutes = workedMinutes;

  bool? _missedCheckOut;
  bool? get missedCheckOut => _$this._missedCheckOut;
  set missedCheckOut(bool? missedCheckOut) =>
      _$this._missedCheckOut = missedCheckOut;

  bool? _workedOnNonWorkingDay;
  bool? get workedOnNonWorkingDay => _$this._workedOnNonWorkingDay;
  set workedOnNonWorkingDay(bool? workedOnNonWorkingDay) =>
      _$this._workedOnNonWorkingDay = workedOnNonWorkingDay;

  AttendanceDetailRowDtoSource_Enum? _source_;
  AttendanceDetailRowDtoSource_Enum? get source_ => _$this._source_;
  set source_(AttendanceDetailRowDtoSource_Enum? source_) =>
      _$this._source_ = source_;

  AttendanceDetailRowDtoBuilder() {
    AttendanceDetailRowDto._defaults(this);
  }

  AttendanceDetailRowDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _date = $v.date;
      _employeeCode = $v.employeeCode;
      _employeeName = $v.employeeName;
      _departmentName = $v.departmentName;
      _status = $v.status;
      _checkInAt = $v.checkInAt;
      _checkOutAt = $v.checkOutAt;
      _workedMinutes = $v.workedMinutes;
      _missedCheckOut = $v.missedCheckOut;
      _workedOnNonWorkingDay = $v.workedOnNonWorkingDay;
      _source_ = $v.source_;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AttendanceDetailRowDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$AttendanceDetailRowDto;
  }

  @override
  void update(void Function(AttendanceDetailRowDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  AttendanceDetailRowDto build() => _build();

  _$AttendanceDetailRowDto _build() {
    final _$result = _$v ??
        new _$AttendanceDetailRowDto._(
            date: BuiltValueNullFieldError.checkNotNull(
                date, r'AttendanceDetailRowDto', 'date'),
            employeeCode: BuiltValueNullFieldError.checkNotNull(
                employeeCode, r'AttendanceDetailRowDto', 'employeeCode'),
            employeeName: BuiltValueNullFieldError.checkNotNull(
                employeeName, r'AttendanceDetailRowDto', 'employeeName'),
            departmentName: BuiltValueNullFieldError.checkNotNull(
                departmentName, r'AttendanceDetailRowDto', 'departmentName'),
            status: BuiltValueNullFieldError.checkNotNull(
                status, r'AttendanceDetailRowDto', 'status'),
            checkInAt: BuiltValueNullFieldError.checkNotNull(
                checkInAt, r'AttendanceDetailRowDto', 'checkInAt'),
            checkOutAt: BuiltValueNullFieldError.checkNotNull(
                checkOutAt, r'AttendanceDetailRowDto', 'checkOutAt'),
            workedMinutes: BuiltValueNullFieldError.checkNotNull(
                workedMinutes, r'AttendanceDetailRowDto', 'workedMinutes'),
            missedCheckOut: BuiltValueNullFieldError.checkNotNull(missedCheckOut, r'AttendanceDetailRowDto', 'missedCheckOut'),
            workedOnNonWorkingDay: BuiltValueNullFieldError.checkNotNull(workedOnNonWorkingDay, r'AttendanceDetailRowDto', 'workedOnNonWorkingDay'),
            source_: BuiltValueNullFieldError.checkNotNull(source_, r'AttendanceDetailRowDto', 'source_'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
