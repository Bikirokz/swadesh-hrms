// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'leave_detail_row_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const LeaveDetailRowDtoHalfDaySessionEnum
    _$leaveDetailRowDtoHalfDaySessionEnum_FIRST =
    const LeaveDetailRowDtoHalfDaySessionEnum._('FIRST');
const LeaveDetailRowDtoHalfDaySessionEnum
    _$leaveDetailRowDtoHalfDaySessionEnum_SECOND =
    const LeaveDetailRowDtoHalfDaySessionEnum._('SECOND');
const LeaveDetailRowDtoHalfDaySessionEnum
    _$leaveDetailRowDtoHalfDaySessionEnum_empty =
    const LeaveDetailRowDtoHalfDaySessionEnum._('empty');

LeaveDetailRowDtoHalfDaySessionEnum
    _$leaveDetailRowDtoHalfDaySessionEnumValueOf(String name) {
  switch (name) {
    case 'FIRST':
      return _$leaveDetailRowDtoHalfDaySessionEnum_FIRST;
    case 'SECOND':
      return _$leaveDetailRowDtoHalfDaySessionEnum_SECOND;
    case 'empty':
      return _$leaveDetailRowDtoHalfDaySessionEnum_empty;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<LeaveDetailRowDtoHalfDaySessionEnum>
    _$leaveDetailRowDtoHalfDaySessionEnumValues = new BuiltSet<
        LeaveDetailRowDtoHalfDaySessionEnum>(const <LeaveDetailRowDtoHalfDaySessionEnum>[
  _$leaveDetailRowDtoHalfDaySessionEnum_FIRST,
  _$leaveDetailRowDtoHalfDaySessionEnum_SECOND,
  _$leaveDetailRowDtoHalfDaySessionEnum_empty,
]);

const LeaveDetailRowDtoStatusEnum
    _$leaveDetailRowDtoStatusEnum_PENDING_MANAGER =
    const LeaveDetailRowDtoStatusEnum._('PENDING_MANAGER');
const LeaveDetailRowDtoStatusEnum _$leaveDetailRowDtoStatusEnum_PENDING_HR =
    const LeaveDetailRowDtoStatusEnum._('PENDING_HR');
const LeaveDetailRowDtoStatusEnum _$leaveDetailRowDtoStatusEnum_APPROVED =
    const LeaveDetailRowDtoStatusEnum._('APPROVED');
const LeaveDetailRowDtoStatusEnum _$leaveDetailRowDtoStatusEnum_REJECTED =
    const LeaveDetailRowDtoStatusEnum._('REJECTED');
const LeaveDetailRowDtoStatusEnum _$leaveDetailRowDtoStatusEnum_CANCELLED =
    const LeaveDetailRowDtoStatusEnum._('CANCELLED');
const LeaveDetailRowDtoStatusEnum _$leaveDetailRowDtoStatusEnum_REVOKED =
    const LeaveDetailRowDtoStatusEnum._('REVOKED');

LeaveDetailRowDtoStatusEnum _$leaveDetailRowDtoStatusEnumValueOf(String name) {
  switch (name) {
    case 'PENDING_MANAGER':
      return _$leaveDetailRowDtoStatusEnum_PENDING_MANAGER;
    case 'PENDING_HR':
      return _$leaveDetailRowDtoStatusEnum_PENDING_HR;
    case 'APPROVED':
      return _$leaveDetailRowDtoStatusEnum_APPROVED;
    case 'REJECTED':
      return _$leaveDetailRowDtoStatusEnum_REJECTED;
    case 'CANCELLED':
      return _$leaveDetailRowDtoStatusEnum_CANCELLED;
    case 'REVOKED':
      return _$leaveDetailRowDtoStatusEnum_REVOKED;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<LeaveDetailRowDtoStatusEnum>
    _$leaveDetailRowDtoStatusEnumValues = new BuiltSet<
        LeaveDetailRowDtoStatusEnum>(const <LeaveDetailRowDtoStatusEnum>[
  _$leaveDetailRowDtoStatusEnum_PENDING_MANAGER,
  _$leaveDetailRowDtoStatusEnum_PENDING_HR,
  _$leaveDetailRowDtoStatusEnum_APPROVED,
  _$leaveDetailRowDtoStatusEnum_REJECTED,
  _$leaveDetailRowDtoStatusEnum_CANCELLED,
  _$leaveDetailRowDtoStatusEnum_REVOKED,
]);

Serializer<LeaveDetailRowDtoHalfDaySessionEnum>
    _$leaveDetailRowDtoHalfDaySessionEnumSerializer =
    new _$LeaveDetailRowDtoHalfDaySessionEnumSerializer();
Serializer<LeaveDetailRowDtoStatusEnum>
    _$leaveDetailRowDtoStatusEnumSerializer =
    new _$LeaveDetailRowDtoStatusEnumSerializer();

class _$LeaveDetailRowDtoHalfDaySessionEnumSerializer
    implements PrimitiveSerializer<LeaveDetailRowDtoHalfDaySessionEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'FIRST': 'FIRST',
    'SECOND': 'SECOND',
    'empty': '',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'FIRST': 'FIRST',
    'SECOND': 'SECOND',
    '': 'empty',
  };

  @override
  final Iterable<Type> types = const <Type>[
    LeaveDetailRowDtoHalfDaySessionEnum
  ];
  @override
  final String wireName = 'LeaveDetailRowDtoHalfDaySessionEnum';

  @override
  Object serialize(
          Serializers serializers, LeaveDetailRowDtoHalfDaySessionEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  LeaveDetailRowDtoHalfDaySessionEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      LeaveDetailRowDtoHalfDaySessionEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$LeaveDetailRowDtoStatusEnumSerializer
    implements PrimitiveSerializer<LeaveDetailRowDtoStatusEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'PENDING_MANAGER': 'PENDING_MANAGER',
    'PENDING_HR': 'PENDING_HR',
    'APPROVED': 'APPROVED',
    'REJECTED': 'REJECTED',
    'CANCELLED': 'CANCELLED',
    'REVOKED': 'REVOKED',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'PENDING_MANAGER': 'PENDING_MANAGER',
    'PENDING_HR': 'PENDING_HR',
    'APPROVED': 'APPROVED',
    'REJECTED': 'REJECTED',
    'CANCELLED': 'CANCELLED',
    'REVOKED': 'REVOKED',
  };

  @override
  final Iterable<Type> types = const <Type>[LeaveDetailRowDtoStatusEnum];
  @override
  final String wireName = 'LeaveDetailRowDtoStatusEnum';

  @override
  Object serialize(Serializers serializers, LeaveDetailRowDtoStatusEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  LeaveDetailRowDtoStatusEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      LeaveDetailRowDtoStatusEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$LeaveDetailRowDto extends LeaveDetailRowDto {
  @override
  final String id;
  @override
  final String employeeCode;
  @override
  final String employeeName;
  @override
  final String departmentName;
  @override
  final String leaveTypeCode;
  @override
  final String leaveTypeName;
  @override
  final bool isPaid;
  @override
  final String fromDate;
  @override
  final String toDate;
  @override
  final bool isHalfDay;
  @override
  final LeaveDetailRowDtoHalfDaySessionEnum halfDaySession;
  @override
  final String days;
  @override
  final LeaveDetailRowDtoStatusEnum status;
  @override
  final DateTime submittedAt;

  factory _$LeaveDetailRowDto(
          [void Function(LeaveDetailRowDtoBuilder)? updates]) =>
      (new LeaveDetailRowDtoBuilder()..update(updates))._build();

  _$LeaveDetailRowDto._(
      {required this.id,
      required this.employeeCode,
      required this.employeeName,
      required this.departmentName,
      required this.leaveTypeCode,
      required this.leaveTypeName,
      required this.isPaid,
      required this.fromDate,
      required this.toDate,
      required this.isHalfDay,
      required this.halfDaySession,
      required this.days,
      required this.status,
      required this.submittedAt})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(id, r'LeaveDetailRowDto', 'id');
    BuiltValueNullFieldError.checkNotNull(
        employeeCode, r'LeaveDetailRowDto', 'employeeCode');
    BuiltValueNullFieldError.checkNotNull(
        employeeName, r'LeaveDetailRowDto', 'employeeName');
    BuiltValueNullFieldError.checkNotNull(
        departmentName, r'LeaveDetailRowDto', 'departmentName');
    BuiltValueNullFieldError.checkNotNull(
        leaveTypeCode, r'LeaveDetailRowDto', 'leaveTypeCode');
    BuiltValueNullFieldError.checkNotNull(
        leaveTypeName, r'LeaveDetailRowDto', 'leaveTypeName');
    BuiltValueNullFieldError.checkNotNull(
        isPaid, r'LeaveDetailRowDto', 'isPaid');
    BuiltValueNullFieldError.checkNotNull(
        fromDate, r'LeaveDetailRowDto', 'fromDate');
    BuiltValueNullFieldError.checkNotNull(
        toDate, r'LeaveDetailRowDto', 'toDate');
    BuiltValueNullFieldError.checkNotNull(
        isHalfDay, r'LeaveDetailRowDto', 'isHalfDay');
    BuiltValueNullFieldError.checkNotNull(
        halfDaySession, r'LeaveDetailRowDto', 'halfDaySession');
    BuiltValueNullFieldError.checkNotNull(days, r'LeaveDetailRowDto', 'days');
    BuiltValueNullFieldError.checkNotNull(
        status, r'LeaveDetailRowDto', 'status');
    BuiltValueNullFieldError.checkNotNull(
        submittedAt, r'LeaveDetailRowDto', 'submittedAt');
  }

  @override
  LeaveDetailRowDto rebuild(void Function(LeaveDetailRowDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  LeaveDetailRowDtoBuilder toBuilder() =>
      new LeaveDetailRowDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is LeaveDetailRowDto &&
        id == other.id &&
        employeeCode == other.employeeCode &&
        employeeName == other.employeeName &&
        departmentName == other.departmentName &&
        leaveTypeCode == other.leaveTypeCode &&
        leaveTypeName == other.leaveTypeName &&
        isPaid == other.isPaid &&
        fromDate == other.fromDate &&
        toDate == other.toDate &&
        isHalfDay == other.isHalfDay &&
        halfDaySession == other.halfDaySession &&
        days == other.days &&
        status == other.status &&
        submittedAt == other.submittedAt;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, id.hashCode);
    _$hash = $jc(_$hash, employeeCode.hashCode);
    _$hash = $jc(_$hash, employeeName.hashCode);
    _$hash = $jc(_$hash, departmentName.hashCode);
    _$hash = $jc(_$hash, leaveTypeCode.hashCode);
    _$hash = $jc(_$hash, leaveTypeName.hashCode);
    _$hash = $jc(_$hash, isPaid.hashCode);
    _$hash = $jc(_$hash, fromDate.hashCode);
    _$hash = $jc(_$hash, toDate.hashCode);
    _$hash = $jc(_$hash, isHalfDay.hashCode);
    _$hash = $jc(_$hash, halfDaySession.hashCode);
    _$hash = $jc(_$hash, days.hashCode);
    _$hash = $jc(_$hash, status.hashCode);
    _$hash = $jc(_$hash, submittedAt.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'LeaveDetailRowDto')
          ..add('id', id)
          ..add('employeeCode', employeeCode)
          ..add('employeeName', employeeName)
          ..add('departmentName', departmentName)
          ..add('leaveTypeCode', leaveTypeCode)
          ..add('leaveTypeName', leaveTypeName)
          ..add('isPaid', isPaid)
          ..add('fromDate', fromDate)
          ..add('toDate', toDate)
          ..add('isHalfDay', isHalfDay)
          ..add('halfDaySession', halfDaySession)
          ..add('days', days)
          ..add('status', status)
          ..add('submittedAt', submittedAt))
        .toString();
  }
}

class LeaveDetailRowDtoBuilder
    implements Builder<LeaveDetailRowDto, LeaveDetailRowDtoBuilder> {
  _$LeaveDetailRowDto? _$v;

  String? _id;
  String? get id => _$this._id;
  set id(String? id) => _$this._id = id;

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

  String? _leaveTypeCode;
  String? get leaveTypeCode => _$this._leaveTypeCode;
  set leaveTypeCode(String? leaveTypeCode) =>
      _$this._leaveTypeCode = leaveTypeCode;

  String? _leaveTypeName;
  String? get leaveTypeName => _$this._leaveTypeName;
  set leaveTypeName(String? leaveTypeName) =>
      _$this._leaveTypeName = leaveTypeName;

  bool? _isPaid;
  bool? get isPaid => _$this._isPaid;
  set isPaid(bool? isPaid) => _$this._isPaid = isPaid;

  String? _fromDate;
  String? get fromDate => _$this._fromDate;
  set fromDate(String? fromDate) => _$this._fromDate = fromDate;

  String? _toDate;
  String? get toDate => _$this._toDate;
  set toDate(String? toDate) => _$this._toDate = toDate;

  bool? _isHalfDay;
  bool? get isHalfDay => _$this._isHalfDay;
  set isHalfDay(bool? isHalfDay) => _$this._isHalfDay = isHalfDay;

  LeaveDetailRowDtoHalfDaySessionEnum? _halfDaySession;
  LeaveDetailRowDtoHalfDaySessionEnum? get halfDaySession =>
      _$this._halfDaySession;
  set halfDaySession(LeaveDetailRowDtoHalfDaySessionEnum? halfDaySession) =>
      _$this._halfDaySession = halfDaySession;

  String? _days;
  String? get days => _$this._days;
  set days(String? days) => _$this._days = days;

  LeaveDetailRowDtoStatusEnum? _status;
  LeaveDetailRowDtoStatusEnum? get status => _$this._status;
  set status(LeaveDetailRowDtoStatusEnum? status) => _$this._status = status;

  DateTime? _submittedAt;
  DateTime? get submittedAt => _$this._submittedAt;
  set submittedAt(DateTime? submittedAt) => _$this._submittedAt = submittedAt;

  LeaveDetailRowDtoBuilder() {
    LeaveDetailRowDto._defaults(this);
  }

  LeaveDetailRowDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _id = $v.id;
      _employeeCode = $v.employeeCode;
      _employeeName = $v.employeeName;
      _departmentName = $v.departmentName;
      _leaveTypeCode = $v.leaveTypeCode;
      _leaveTypeName = $v.leaveTypeName;
      _isPaid = $v.isPaid;
      _fromDate = $v.fromDate;
      _toDate = $v.toDate;
      _isHalfDay = $v.isHalfDay;
      _halfDaySession = $v.halfDaySession;
      _days = $v.days;
      _status = $v.status;
      _submittedAt = $v.submittedAt;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(LeaveDetailRowDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$LeaveDetailRowDto;
  }

  @override
  void update(void Function(LeaveDetailRowDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  LeaveDetailRowDto build() => _build();

  _$LeaveDetailRowDto _build() {
    final _$result = _$v ??
        new _$LeaveDetailRowDto._(
            id: BuiltValueNullFieldError.checkNotNull(
                id, r'LeaveDetailRowDto', 'id'),
            employeeCode: BuiltValueNullFieldError.checkNotNull(
                employeeCode, r'LeaveDetailRowDto', 'employeeCode'),
            employeeName: BuiltValueNullFieldError.checkNotNull(
                employeeName, r'LeaveDetailRowDto', 'employeeName'),
            departmentName: BuiltValueNullFieldError.checkNotNull(
                departmentName, r'LeaveDetailRowDto', 'departmentName'),
            leaveTypeCode: BuiltValueNullFieldError.checkNotNull(
                leaveTypeCode, r'LeaveDetailRowDto', 'leaveTypeCode'),
            leaveTypeName: BuiltValueNullFieldError.checkNotNull(
                leaveTypeName, r'LeaveDetailRowDto', 'leaveTypeName'),
            isPaid: BuiltValueNullFieldError.checkNotNull(
                isPaid, r'LeaveDetailRowDto', 'isPaid'),
            fromDate: BuiltValueNullFieldError.checkNotNull(
                fromDate, r'LeaveDetailRowDto', 'fromDate'),
            toDate:
                BuiltValueNullFieldError.checkNotNull(toDate, r'LeaveDetailRowDto', 'toDate'),
            isHalfDay: BuiltValueNullFieldError.checkNotNull(isHalfDay, r'LeaveDetailRowDto', 'isHalfDay'),
            halfDaySession: BuiltValueNullFieldError.checkNotNull(halfDaySession, r'LeaveDetailRowDto', 'halfDaySession'),
            days: BuiltValueNullFieldError.checkNotNull(days, r'LeaveDetailRowDto', 'days'),
            status: BuiltValueNullFieldError.checkNotNull(status, r'LeaveDetailRowDto', 'status'),
            submittedAt: BuiltValueNullFieldError.checkNotNull(submittedAt, r'LeaveDetailRowDto', 'submittedAt'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
