// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'correct_attendance_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const CorrectAttendanceDtoStatusEnum _$correctAttendanceDtoStatusEnum_PRESENT =
    const CorrectAttendanceDtoStatusEnum._('PRESENT');
const CorrectAttendanceDtoStatusEnum _$correctAttendanceDtoStatusEnum_HALF_DAY =
    const CorrectAttendanceDtoStatusEnum._('HALF_DAY');
const CorrectAttendanceDtoStatusEnum _$correctAttendanceDtoStatusEnum_ABSENT =
    const CorrectAttendanceDtoStatusEnum._('ABSENT');
const CorrectAttendanceDtoStatusEnum _$correctAttendanceDtoStatusEnum_LEAVE =
    const CorrectAttendanceDtoStatusEnum._('LEAVE');
const CorrectAttendanceDtoStatusEnum _$correctAttendanceDtoStatusEnum_WEEKOFF =
    const CorrectAttendanceDtoStatusEnum._('WEEKOFF');
const CorrectAttendanceDtoStatusEnum _$correctAttendanceDtoStatusEnum_HOLIDAY =
    const CorrectAttendanceDtoStatusEnum._('HOLIDAY');

CorrectAttendanceDtoStatusEnum _$correctAttendanceDtoStatusEnumValueOf(
    String name) {
  switch (name) {
    case 'PRESENT':
      return _$correctAttendanceDtoStatusEnum_PRESENT;
    case 'HALF_DAY':
      return _$correctAttendanceDtoStatusEnum_HALF_DAY;
    case 'ABSENT':
      return _$correctAttendanceDtoStatusEnum_ABSENT;
    case 'LEAVE':
      return _$correctAttendanceDtoStatusEnum_LEAVE;
    case 'WEEKOFF':
      return _$correctAttendanceDtoStatusEnum_WEEKOFF;
    case 'HOLIDAY':
      return _$correctAttendanceDtoStatusEnum_HOLIDAY;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<CorrectAttendanceDtoStatusEnum>
    _$correctAttendanceDtoStatusEnumValues = new BuiltSet<
        CorrectAttendanceDtoStatusEnum>(const <CorrectAttendanceDtoStatusEnum>[
  _$correctAttendanceDtoStatusEnum_PRESENT,
  _$correctAttendanceDtoStatusEnum_HALF_DAY,
  _$correctAttendanceDtoStatusEnum_ABSENT,
  _$correctAttendanceDtoStatusEnum_LEAVE,
  _$correctAttendanceDtoStatusEnum_WEEKOFF,
  _$correctAttendanceDtoStatusEnum_HOLIDAY,
]);

Serializer<CorrectAttendanceDtoStatusEnum>
    _$correctAttendanceDtoStatusEnumSerializer =
    new _$CorrectAttendanceDtoStatusEnumSerializer();

class _$CorrectAttendanceDtoStatusEnumSerializer
    implements PrimitiveSerializer<CorrectAttendanceDtoStatusEnum> {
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
  final Iterable<Type> types = const <Type>[CorrectAttendanceDtoStatusEnum];
  @override
  final String wireName = 'CorrectAttendanceDtoStatusEnum';

  @override
  Object serialize(
          Serializers serializers, CorrectAttendanceDtoStatusEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  CorrectAttendanceDtoStatusEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      CorrectAttendanceDtoStatusEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$CorrectAttendanceDto extends CorrectAttendanceDto {
  @override
  final String? checkInAt;
  @override
  final String? checkOutAt;
  @override
  final CorrectAttendanceDtoStatusEnum? status;
  @override
  final String reason;

  factory _$CorrectAttendanceDto(
          [void Function(CorrectAttendanceDtoBuilder)? updates]) =>
      (new CorrectAttendanceDtoBuilder()..update(updates))._build();

  _$CorrectAttendanceDto._(
      {this.checkInAt, this.checkOutAt, this.status, required this.reason})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        reason, r'CorrectAttendanceDto', 'reason');
  }

  @override
  CorrectAttendanceDto rebuild(
          void Function(CorrectAttendanceDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CorrectAttendanceDtoBuilder toBuilder() =>
      new CorrectAttendanceDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CorrectAttendanceDto &&
        checkInAt == other.checkInAt &&
        checkOutAt == other.checkOutAt &&
        status == other.status &&
        reason == other.reason;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, checkInAt.hashCode);
    _$hash = $jc(_$hash, checkOutAt.hashCode);
    _$hash = $jc(_$hash, status.hashCode);
    _$hash = $jc(_$hash, reason.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CorrectAttendanceDto')
          ..add('checkInAt', checkInAt)
          ..add('checkOutAt', checkOutAt)
          ..add('status', status)
          ..add('reason', reason))
        .toString();
  }
}

class CorrectAttendanceDtoBuilder
    implements Builder<CorrectAttendanceDto, CorrectAttendanceDtoBuilder> {
  _$CorrectAttendanceDto? _$v;

  String? _checkInAt;
  String? get checkInAt => _$this._checkInAt;
  set checkInAt(String? checkInAt) => _$this._checkInAt = checkInAt;

  String? _checkOutAt;
  String? get checkOutAt => _$this._checkOutAt;
  set checkOutAt(String? checkOutAt) => _$this._checkOutAt = checkOutAt;

  CorrectAttendanceDtoStatusEnum? _status;
  CorrectAttendanceDtoStatusEnum? get status => _$this._status;
  set status(CorrectAttendanceDtoStatusEnum? status) => _$this._status = status;

  String? _reason;
  String? get reason => _$this._reason;
  set reason(String? reason) => _$this._reason = reason;

  CorrectAttendanceDtoBuilder() {
    CorrectAttendanceDto._defaults(this);
  }

  CorrectAttendanceDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _checkInAt = $v.checkInAt;
      _checkOutAt = $v.checkOutAt;
      _status = $v.status;
      _reason = $v.reason;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CorrectAttendanceDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$CorrectAttendanceDto;
  }

  @override
  void update(void Function(CorrectAttendanceDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CorrectAttendanceDto build() => _build();

  _$CorrectAttendanceDto _build() {
    final _$result = _$v ??
        new _$CorrectAttendanceDto._(
            checkInAt: checkInAt,
            checkOutAt: checkOutAt,
            status: status,
            reason: BuiltValueNullFieldError.checkNotNull(
                reason, r'CorrectAttendanceDto', 'reason'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
