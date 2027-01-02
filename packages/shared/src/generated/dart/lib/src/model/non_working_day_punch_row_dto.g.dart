// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'non_working_day_punch_row_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const NonWorkingDayPunchRowDtoClassificationEnum
    _$nonWorkingDayPunchRowDtoClassificationEnum_PRESENT =
    const NonWorkingDayPunchRowDtoClassificationEnum._('PRESENT');
const NonWorkingDayPunchRowDtoClassificationEnum
    _$nonWorkingDayPunchRowDtoClassificationEnum_HALF_DAY =
    const NonWorkingDayPunchRowDtoClassificationEnum._('HALF_DAY');
const NonWorkingDayPunchRowDtoClassificationEnum
    _$nonWorkingDayPunchRowDtoClassificationEnum_ABSENT =
    const NonWorkingDayPunchRowDtoClassificationEnum._('ABSENT');
const NonWorkingDayPunchRowDtoClassificationEnum
    _$nonWorkingDayPunchRowDtoClassificationEnum_LEAVE =
    const NonWorkingDayPunchRowDtoClassificationEnum._('LEAVE');
const NonWorkingDayPunchRowDtoClassificationEnum
    _$nonWorkingDayPunchRowDtoClassificationEnum_WEEKOFF =
    const NonWorkingDayPunchRowDtoClassificationEnum._('WEEKOFF');
const NonWorkingDayPunchRowDtoClassificationEnum
    _$nonWorkingDayPunchRowDtoClassificationEnum_HOLIDAY =
    const NonWorkingDayPunchRowDtoClassificationEnum._('HOLIDAY');

NonWorkingDayPunchRowDtoClassificationEnum
    _$nonWorkingDayPunchRowDtoClassificationEnumValueOf(String name) {
  switch (name) {
    case 'PRESENT':
      return _$nonWorkingDayPunchRowDtoClassificationEnum_PRESENT;
    case 'HALF_DAY':
      return _$nonWorkingDayPunchRowDtoClassificationEnum_HALF_DAY;
    case 'ABSENT':
      return _$nonWorkingDayPunchRowDtoClassificationEnum_ABSENT;
    case 'LEAVE':
      return _$nonWorkingDayPunchRowDtoClassificationEnum_LEAVE;
    case 'WEEKOFF':
      return _$nonWorkingDayPunchRowDtoClassificationEnum_WEEKOFF;
    case 'HOLIDAY':
      return _$nonWorkingDayPunchRowDtoClassificationEnum_HOLIDAY;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<NonWorkingDayPunchRowDtoClassificationEnum>
    _$nonWorkingDayPunchRowDtoClassificationEnumValues = new BuiltSet<
        NonWorkingDayPunchRowDtoClassificationEnum>(const <NonWorkingDayPunchRowDtoClassificationEnum>[
  _$nonWorkingDayPunchRowDtoClassificationEnum_PRESENT,
  _$nonWorkingDayPunchRowDtoClassificationEnum_HALF_DAY,
  _$nonWorkingDayPunchRowDtoClassificationEnum_ABSENT,
  _$nonWorkingDayPunchRowDtoClassificationEnum_LEAVE,
  _$nonWorkingDayPunchRowDtoClassificationEnum_WEEKOFF,
  _$nonWorkingDayPunchRowDtoClassificationEnum_HOLIDAY,
]);

const NonWorkingDayPunchRowDtoSource_Enum
    _$nonWorkingDayPunchRowDtoSourceEnum_APP =
    const NonWorkingDayPunchRowDtoSource_Enum._('APP');
const NonWorkingDayPunchRowDtoSource_Enum
    _$nonWorkingDayPunchRowDtoSourceEnum_WEB =
    const NonWorkingDayPunchRowDtoSource_Enum._('WEB');
const NonWorkingDayPunchRowDtoSource_Enum
    _$nonWorkingDayPunchRowDtoSourceEnum_ADMIN_CORRECTION =
    const NonWorkingDayPunchRowDtoSource_Enum._('ADMIN_CORRECTION');

NonWorkingDayPunchRowDtoSource_Enum _$nonWorkingDayPunchRowDtoSourceEnumValueOf(
    String name) {
  switch (name) {
    case 'APP':
      return _$nonWorkingDayPunchRowDtoSourceEnum_APP;
    case 'WEB':
      return _$nonWorkingDayPunchRowDtoSourceEnum_WEB;
    case 'ADMIN_CORRECTION':
      return _$nonWorkingDayPunchRowDtoSourceEnum_ADMIN_CORRECTION;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<NonWorkingDayPunchRowDtoSource_Enum>
    _$nonWorkingDayPunchRowDtoSourceEnumValues = new BuiltSet<
        NonWorkingDayPunchRowDtoSource_Enum>(const <NonWorkingDayPunchRowDtoSource_Enum>[
  _$nonWorkingDayPunchRowDtoSourceEnum_APP,
  _$nonWorkingDayPunchRowDtoSourceEnum_WEB,
  _$nonWorkingDayPunchRowDtoSourceEnum_ADMIN_CORRECTION,
]);

Serializer<NonWorkingDayPunchRowDtoClassificationEnum>
    _$nonWorkingDayPunchRowDtoClassificationEnumSerializer =
    new _$NonWorkingDayPunchRowDtoClassificationEnumSerializer();
Serializer<NonWorkingDayPunchRowDtoSource_Enum>
    _$nonWorkingDayPunchRowDtoSourceEnumSerializer =
    new _$NonWorkingDayPunchRowDtoSource_EnumSerializer();

class _$NonWorkingDayPunchRowDtoClassificationEnumSerializer
    implements PrimitiveSerializer<NonWorkingDayPunchRowDtoClassificationEnum> {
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
  final Iterable<Type> types = const <Type>[
    NonWorkingDayPunchRowDtoClassificationEnum
  ];
  @override
  final String wireName = 'NonWorkingDayPunchRowDtoClassificationEnum';

  @override
  Object serialize(Serializers serializers,
          NonWorkingDayPunchRowDtoClassificationEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  NonWorkingDayPunchRowDtoClassificationEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      NonWorkingDayPunchRowDtoClassificationEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$NonWorkingDayPunchRowDtoSource_EnumSerializer
    implements PrimitiveSerializer<NonWorkingDayPunchRowDtoSource_Enum> {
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
  final Iterable<Type> types = const <Type>[
    NonWorkingDayPunchRowDtoSource_Enum
  ];
  @override
  final String wireName = 'NonWorkingDayPunchRowDtoSource_Enum';

  @override
  Object serialize(
          Serializers serializers, NonWorkingDayPunchRowDtoSource_Enum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  NonWorkingDayPunchRowDtoSource_Enum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      NonWorkingDayPunchRowDtoSource_Enum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$NonWorkingDayPunchRowDto extends NonWorkingDayPunchRowDto {
  @override
  final String date;
  @override
  final String employeeCode;
  @override
  final String employeeName;
  @override
  final String departmentName;
  @override
  final NonWorkingDayPunchRowDtoClassificationEnum classification;
  @override
  final String checkInAt;
  @override
  final String checkOutAt;
  @override
  final num workedMinutes;
  @override
  final NonWorkingDayPunchRowDtoSource_Enum source_;

  factory _$NonWorkingDayPunchRowDto(
          [void Function(NonWorkingDayPunchRowDtoBuilder)? updates]) =>
      (new NonWorkingDayPunchRowDtoBuilder()..update(updates))._build();

  _$NonWorkingDayPunchRowDto._(
      {required this.date,
      required this.employeeCode,
      required this.employeeName,
      required this.departmentName,
      required this.classification,
      required this.checkInAt,
      required this.checkOutAt,
      required this.workedMinutes,
      required this.source_})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        date, r'NonWorkingDayPunchRowDto', 'date');
    BuiltValueNullFieldError.checkNotNull(
        employeeCode, r'NonWorkingDayPunchRowDto', 'employeeCode');
    BuiltValueNullFieldError.checkNotNull(
        employeeName, r'NonWorkingDayPunchRowDto', 'employeeName');
    BuiltValueNullFieldError.checkNotNull(
        departmentName, r'NonWorkingDayPunchRowDto', 'departmentName');
    BuiltValueNullFieldError.checkNotNull(
        classification, r'NonWorkingDayPunchRowDto', 'classification');
    BuiltValueNullFieldError.checkNotNull(
        checkInAt, r'NonWorkingDayPunchRowDto', 'checkInAt');
    BuiltValueNullFieldError.checkNotNull(
        checkOutAt, r'NonWorkingDayPunchRowDto', 'checkOutAt');
    BuiltValueNullFieldError.checkNotNull(
        workedMinutes, r'NonWorkingDayPunchRowDto', 'workedMinutes');
    BuiltValueNullFieldError.checkNotNull(
        source_, r'NonWorkingDayPunchRowDto', 'source_');
  }

  @override
  NonWorkingDayPunchRowDto rebuild(
          void Function(NonWorkingDayPunchRowDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  NonWorkingDayPunchRowDtoBuilder toBuilder() =>
      new NonWorkingDayPunchRowDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is NonWorkingDayPunchRowDto &&
        date == other.date &&
        employeeCode == other.employeeCode &&
        employeeName == other.employeeName &&
        departmentName == other.departmentName &&
        classification == other.classification &&
        checkInAt == other.checkInAt &&
        checkOutAt == other.checkOutAt &&
        workedMinutes == other.workedMinutes &&
        source_ == other.source_;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, date.hashCode);
    _$hash = $jc(_$hash, employeeCode.hashCode);
    _$hash = $jc(_$hash, employeeName.hashCode);
    _$hash = $jc(_$hash, departmentName.hashCode);
    _$hash = $jc(_$hash, classification.hashCode);
    _$hash = $jc(_$hash, checkInAt.hashCode);
    _$hash = $jc(_$hash, checkOutAt.hashCode);
    _$hash = $jc(_$hash, workedMinutes.hashCode);
    _$hash = $jc(_$hash, source_.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'NonWorkingDayPunchRowDto')
          ..add('date', date)
          ..add('employeeCode', employeeCode)
          ..add('employeeName', employeeName)
          ..add('departmentName', departmentName)
          ..add('classification', classification)
          ..add('checkInAt', checkInAt)
          ..add('checkOutAt', checkOutAt)
          ..add('workedMinutes', workedMinutes)
          ..add('source_', source_))
        .toString();
  }
}

class NonWorkingDayPunchRowDtoBuilder
    implements
        Builder<NonWorkingDayPunchRowDto, NonWorkingDayPunchRowDtoBuilder> {
  _$NonWorkingDayPunchRowDto? _$v;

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

  NonWorkingDayPunchRowDtoClassificationEnum? _classification;
  NonWorkingDayPunchRowDtoClassificationEnum? get classification =>
      _$this._classification;
  set classification(
          NonWorkingDayPunchRowDtoClassificationEnum? classification) =>
      _$this._classification = classification;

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

  NonWorkingDayPunchRowDtoSource_Enum? _source_;
  NonWorkingDayPunchRowDtoSource_Enum? get source_ => _$this._source_;
  set source_(NonWorkingDayPunchRowDtoSource_Enum? source_) =>
      _$this._source_ = source_;

  NonWorkingDayPunchRowDtoBuilder() {
    NonWorkingDayPunchRowDto._defaults(this);
  }

  NonWorkingDayPunchRowDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _date = $v.date;
      _employeeCode = $v.employeeCode;
      _employeeName = $v.employeeName;
      _departmentName = $v.departmentName;
      _classification = $v.classification;
      _checkInAt = $v.checkInAt;
      _checkOutAt = $v.checkOutAt;
      _workedMinutes = $v.workedMinutes;
      _source_ = $v.source_;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(NonWorkingDayPunchRowDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$NonWorkingDayPunchRowDto;
  }

  @override
  void update(void Function(NonWorkingDayPunchRowDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  NonWorkingDayPunchRowDto build() => _build();

  _$NonWorkingDayPunchRowDto _build() {
    final _$result = _$v ??
        new _$NonWorkingDayPunchRowDto._(
            date: BuiltValueNullFieldError.checkNotNull(
                date, r'NonWorkingDayPunchRowDto', 'date'),
            employeeCode: BuiltValueNullFieldError.checkNotNull(
                employeeCode, r'NonWorkingDayPunchRowDto', 'employeeCode'),
            employeeName: BuiltValueNullFieldError.checkNotNull(
                employeeName, r'NonWorkingDayPunchRowDto', 'employeeName'),
            departmentName: BuiltValueNullFieldError.checkNotNull(
                departmentName, r'NonWorkingDayPunchRowDto', 'departmentName'),
            classification: BuiltValueNullFieldError.checkNotNull(
                classification, r'NonWorkingDayPunchRowDto', 'classification'),
            checkInAt: BuiltValueNullFieldError.checkNotNull(
                checkInAt, r'NonWorkingDayPunchRowDto', 'checkInAt'),
            checkOutAt: BuiltValueNullFieldError.checkNotNull(
                checkOutAt, r'NonWorkingDayPunchRowDto', 'checkOutAt'),
            workedMinutes:
                BuiltValueNullFieldError.checkNotNull(workedMinutes, r'NonWorkingDayPunchRowDto', 'workedMinutes'),
            source_: BuiltValueNullFieldError.checkNotNull(source_, r'NonWorkingDayPunchRowDto', 'source_'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
