// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'attendance_record_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const AttendanceRecordDtoStatusEnum _$attendanceRecordDtoStatusEnum_PRESENT =
    const AttendanceRecordDtoStatusEnum._('PRESENT');
const AttendanceRecordDtoStatusEnum _$attendanceRecordDtoStatusEnum_HALF_DAY =
    const AttendanceRecordDtoStatusEnum._('HALF_DAY');
const AttendanceRecordDtoStatusEnum _$attendanceRecordDtoStatusEnum_ABSENT =
    const AttendanceRecordDtoStatusEnum._('ABSENT');
const AttendanceRecordDtoStatusEnum _$attendanceRecordDtoStatusEnum_LEAVE =
    const AttendanceRecordDtoStatusEnum._('LEAVE');
const AttendanceRecordDtoStatusEnum _$attendanceRecordDtoStatusEnum_WEEKOFF =
    const AttendanceRecordDtoStatusEnum._('WEEKOFF');
const AttendanceRecordDtoStatusEnum _$attendanceRecordDtoStatusEnum_HOLIDAY =
    const AttendanceRecordDtoStatusEnum._('HOLIDAY');

AttendanceRecordDtoStatusEnum _$attendanceRecordDtoStatusEnumValueOf(
    String name) {
  switch (name) {
    case 'PRESENT':
      return _$attendanceRecordDtoStatusEnum_PRESENT;
    case 'HALF_DAY':
      return _$attendanceRecordDtoStatusEnum_HALF_DAY;
    case 'ABSENT':
      return _$attendanceRecordDtoStatusEnum_ABSENT;
    case 'LEAVE':
      return _$attendanceRecordDtoStatusEnum_LEAVE;
    case 'WEEKOFF':
      return _$attendanceRecordDtoStatusEnum_WEEKOFF;
    case 'HOLIDAY':
      return _$attendanceRecordDtoStatusEnum_HOLIDAY;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<AttendanceRecordDtoStatusEnum>
    _$attendanceRecordDtoStatusEnumValues = new BuiltSet<
        AttendanceRecordDtoStatusEnum>(const <AttendanceRecordDtoStatusEnum>[
  _$attendanceRecordDtoStatusEnum_PRESENT,
  _$attendanceRecordDtoStatusEnum_HALF_DAY,
  _$attendanceRecordDtoStatusEnum_ABSENT,
  _$attendanceRecordDtoStatusEnum_LEAVE,
  _$attendanceRecordDtoStatusEnum_WEEKOFF,
  _$attendanceRecordDtoStatusEnum_HOLIDAY,
]);

Serializer<AttendanceRecordDtoStatusEnum>
    _$attendanceRecordDtoStatusEnumSerializer =
    new _$AttendanceRecordDtoStatusEnumSerializer();

class _$AttendanceRecordDtoStatusEnumSerializer
    implements PrimitiveSerializer<AttendanceRecordDtoStatusEnum> {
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
  final Iterable<Type> types = const <Type>[AttendanceRecordDtoStatusEnum];
  @override
  final String wireName = 'AttendanceRecordDtoStatusEnum';

  @override
  Object serialize(
          Serializers serializers, AttendanceRecordDtoStatusEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  AttendanceRecordDtoStatusEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      AttendanceRecordDtoStatusEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$AttendanceRecordDto extends AttendanceRecordDto {
  @override
  final String id;
  @override
  final String userId;
  @override
  final String? employeeCode;
  @override
  final String? employeeName;
  @override
  final String? departmentName;
  @override
  final String date;
  @override
  final String? checkInAt;
  @override
  final String? checkInLocationName;
  @override
  final num? checkInDistanceM;
  @override
  final String? checkOutAt;
  @override
  final String? checkOutLocationName;
  @override
  final num? checkOutDistanceM;
  @override
  final AttendanceRecordDtoStatusEnum status;
  @override
  final num workedMinutes;
  @override
  final bool missedCheckOut;
  @override
  final bool workedOnNonWorkingDay;
  @override
  final bool isMockLocationFlag;
  @override
  final String source_;

  factory _$AttendanceRecordDto(
          [void Function(AttendanceRecordDtoBuilder)? updates]) =>
      (new AttendanceRecordDtoBuilder()..update(updates))._build();

  _$AttendanceRecordDto._(
      {required this.id,
      required this.userId,
      this.employeeCode,
      this.employeeName,
      this.departmentName,
      required this.date,
      this.checkInAt,
      this.checkInLocationName,
      this.checkInDistanceM,
      this.checkOutAt,
      this.checkOutLocationName,
      this.checkOutDistanceM,
      required this.status,
      required this.workedMinutes,
      required this.missedCheckOut,
      required this.workedOnNonWorkingDay,
      required this.isMockLocationFlag,
      required this.source_})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(id, r'AttendanceRecordDto', 'id');
    BuiltValueNullFieldError.checkNotNull(
        userId, r'AttendanceRecordDto', 'userId');
    BuiltValueNullFieldError.checkNotNull(date, r'AttendanceRecordDto', 'date');
    BuiltValueNullFieldError.checkNotNull(
        status, r'AttendanceRecordDto', 'status');
    BuiltValueNullFieldError.checkNotNull(
        workedMinutes, r'AttendanceRecordDto', 'workedMinutes');
    BuiltValueNullFieldError.checkNotNull(
        missedCheckOut, r'AttendanceRecordDto', 'missedCheckOut');
    BuiltValueNullFieldError.checkNotNull(
        workedOnNonWorkingDay, r'AttendanceRecordDto', 'workedOnNonWorkingDay');
    BuiltValueNullFieldError.checkNotNull(
        isMockLocationFlag, r'AttendanceRecordDto', 'isMockLocationFlag');
    BuiltValueNullFieldError.checkNotNull(
        source_, r'AttendanceRecordDto', 'source_');
  }

  @override
  AttendanceRecordDto rebuild(
          void Function(AttendanceRecordDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AttendanceRecordDtoBuilder toBuilder() =>
      new AttendanceRecordDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AttendanceRecordDto &&
        id == other.id &&
        userId == other.userId &&
        employeeCode == other.employeeCode &&
        employeeName == other.employeeName &&
        departmentName == other.departmentName &&
        date == other.date &&
        checkInAt == other.checkInAt &&
        checkInLocationName == other.checkInLocationName &&
        checkInDistanceM == other.checkInDistanceM &&
        checkOutAt == other.checkOutAt &&
        checkOutLocationName == other.checkOutLocationName &&
        checkOutDistanceM == other.checkOutDistanceM &&
        status == other.status &&
        workedMinutes == other.workedMinutes &&
        missedCheckOut == other.missedCheckOut &&
        workedOnNonWorkingDay == other.workedOnNonWorkingDay &&
        isMockLocationFlag == other.isMockLocationFlag &&
        source_ == other.source_;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, id.hashCode);
    _$hash = $jc(_$hash, userId.hashCode);
    _$hash = $jc(_$hash, employeeCode.hashCode);
    _$hash = $jc(_$hash, employeeName.hashCode);
    _$hash = $jc(_$hash, departmentName.hashCode);
    _$hash = $jc(_$hash, date.hashCode);
    _$hash = $jc(_$hash, checkInAt.hashCode);
    _$hash = $jc(_$hash, checkInLocationName.hashCode);
    _$hash = $jc(_$hash, checkInDistanceM.hashCode);
    _$hash = $jc(_$hash, checkOutAt.hashCode);
    _$hash = $jc(_$hash, checkOutLocationName.hashCode);
    _$hash = $jc(_$hash, checkOutDistanceM.hashCode);
    _$hash = $jc(_$hash, status.hashCode);
    _$hash = $jc(_$hash, workedMinutes.hashCode);
    _$hash = $jc(_$hash, missedCheckOut.hashCode);
    _$hash = $jc(_$hash, workedOnNonWorkingDay.hashCode);
    _$hash = $jc(_$hash, isMockLocationFlag.hashCode);
    _$hash = $jc(_$hash, source_.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'AttendanceRecordDto')
          ..add('id', id)
          ..add('userId', userId)
          ..add('employeeCode', employeeCode)
          ..add('employeeName', employeeName)
          ..add('departmentName', departmentName)
          ..add('date', date)
          ..add('checkInAt', checkInAt)
          ..add('checkInLocationName', checkInLocationName)
          ..add('checkInDistanceM', checkInDistanceM)
          ..add('checkOutAt', checkOutAt)
          ..add('checkOutLocationName', checkOutLocationName)
          ..add('checkOutDistanceM', checkOutDistanceM)
          ..add('status', status)
          ..add('workedMinutes', workedMinutes)
          ..add('missedCheckOut', missedCheckOut)
          ..add('workedOnNonWorkingDay', workedOnNonWorkingDay)
          ..add('isMockLocationFlag', isMockLocationFlag)
          ..add('source_', source_))
        .toString();
  }
}

class AttendanceRecordDtoBuilder
    implements Builder<AttendanceRecordDto, AttendanceRecordDtoBuilder> {
  _$AttendanceRecordDto? _$v;

  String? _id;
  String? get id => _$this._id;
  set id(String? id) => _$this._id = id;

  String? _userId;
  String? get userId => _$this._userId;
  set userId(String? userId) => _$this._userId = userId;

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

  String? _date;
  String? get date => _$this._date;
  set date(String? date) => _$this._date = date;

  String? _checkInAt;
  String? get checkInAt => _$this._checkInAt;
  set checkInAt(String? checkInAt) => _$this._checkInAt = checkInAt;

  String? _checkInLocationName;
  String? get checkInLocationName => _$this._checkInLocationName;
  set checkInLocationName(String? checkInLocationName) =>
      _$this._checkInLocationName = checkInLocationName;

  num? _checkInDistanceM;
  num? get checkInDistanceM => _$this._checkInDistanceM;
  set checkInDistanceM(num? checkInDistanceM) =>
      _$this._checkInDistanceM = checkInDistanceM;

  String? _checkOutAt;
  String? get checkOutAt => _$this._checkOutAt;
  set checkOutAt(String? checkOutAt) => _$this._checkOutAt = checkOutAt;

  String? _checkOutLocationName;
  String? get checkOutLocationName => _$this._checkOutLocationName;
  set checkOutLocationName(String? checkOutLocationName) =>
      _$this._checkOutLocationName = checkOutLocationName;

  num? _checkOutDistanceM;
  num? get checkOutDistanceM => _$this._checkOutDistanceM;
  set checkOutDistanceM(num? checkOutDistanceM) =>
      _$this._checkOutDistanceM = checkOutDistanceM;

  AttendanceRecordDtoStatusEnum? _status;
  AttendanceRecordDtoStatusEnum? get status => _$this._status;
  set status(AttendanceRecordDtoStatusEnum? status) => _$this._status = status;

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

  bool? _isMockLocationFlag;
  bool? get isMockLocationFlag => _$this._isMockLocationFlag;
  set isMockLocationFlag(bool? isMockLocationFlag) =>
      _$this._isMockLocationFlag = isMockLocationFlag;

  String? _source_;
  String? get source_ => _$this._source_;
  set source_(String? source_) => _$this._source_ = source_;

  AttendanceRecordDtoBuilder() {
    AttendanceRecordDto._defaults(this);
  }

  AttendanceRecordDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _id = $v.id;
      _userId = $v.userId;
      _employeeCode = $v.employeeCode;
      _employeeName = $v.employeeName;
      _departmentName = $v.departmentName;
      _date = $v.date;
      _checkInAt = $v.checkInAt;
      _checkInLocationName = $v.checkInLocationName;
      _checkInDistanceM = $v.checkInDistanceM;
      _checkOutAt = $v.checkOutAt;
      _checkOutLocationName = $v.checkOutLocationName;
      _checkOutDistanceM = $v.checkOutDistanceM;
      _status = $v.status;
      _workedMinutes = $v.workedMinutes;
      _missedCheckOut = $v.missedCheckOut;
      _workedOnNonWorkingDay = $v.workedOnNonWorkingDay;
      _isMockLocationFlag = $v.isMockLocationFlag;
      _source_ = $v.source_;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AttendanceRecordDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$AttendanceRecordDto;
  }

  @override
  void update(void Function(AttendanceRecordDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  AttendanceRecordDto build() => _build();

  _$AttendanceRecordDto _build() {
    final _$result = _$v ??
        new _$AttendanceRecordDto._(
            id: BuiltValueNullFieldError.checkNotNull(
                id, r'AttendanceRecordDto', 'id'),
            userId: BuiltValueNullFieldError.checkNotNull(
                userId, r'AttendanceRecordDto', 'userId'),
            employeeCode: employeeCode,
            employeeName: employeeName,
            departmentName: departmentName,
            date: BuiltValueNullFieldError.checkNotNull(
                date, r'AttendanceRecordDto', 'date'),
            checkInAt: checkInAt,
            checkInLocationName: checkInLocationName,
            checkInDistanceM: checkInDistanceM,
            checkOutAt: checkOutAt,
            checkOutLocationName: checkOutLocationName,
            checkOutDistanceM: checkOutDistanceM,
            status: BuiltValueNullFieldError.checkNotNull(
                status, r'AttendanceRecordDto', 'status'),
            workedMinutes: BuiltValueNullFieldError.checkNotNull(
                workedMinutes, r'AttendanceRecordDto', 'workedMinutes'),
            missedCheckOut: BuiltValueNullFieldError.checkNotNull(
                missedCheckOut, r'AttendanceRecordDto', 'missedCheckOut'),
            workedOnNonWorkingDay: BuiltValueNullFieldError.checkNotNull(
                workedOnNonWorkingDay, r'AttendanceRecordDto', 'workedOnNonWorkingDay'),
            isMockLocationFlag: BuiltValueNullFieldError.checkNotNull(
                isMockLocationFlag, r'AttendanceRecordDto', 'isMockLocationFlag'),
            source_: BuiltValueNullFieldError.checkNotNull(
                source_, r'AttendanceRecordDto', 'source_'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
