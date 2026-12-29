// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_leave_request_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const CreateLeaveRequestDtoHalfDaySessionEnum
    _$createLeaveRequestDtoHalfDaySessionEnum_FIRST =
    const CreateLeaveRequestDtoHalfDaySessionEnum._('FIRST');
const CreateLeaveRequestDtoHalfDaySessionEnum
    _$createLeaveRequestDtoHalfDaySessionEnum_SECOND =
    const CreateLeaveRequestDtoHalfDaySessionEnum._('SECOND');

CreateLeaveRequestDtoHalfDaySessionEnum
    _$createLeaveRequestDtoHalfDaySessionEnumValueOf(String name) {
  switch (name) {
    case 'FIRST':
      return _$createLeaveRequestDtoHalfDaySessionEnum_FIRST;
    case 'SECOND':
      return _$createLeaveRequestDtoHalfDaySessionEnum_SECOND;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<CreateLeaveRequestDtoHalfDaySessionEnum>
    _$createLeaveRequestDtoHalfDaySessionEnumValues = new BuiltSet<
        CreateLeaveRequestDtoHalfDaySessionEnum>(const <CreateLeaveRequestDtoHalfDaySessionEnum>[
  _$createLeaveRequestDtoHalfDaySessionEnum_FIRST,
  _$createLeaveRequestDtoHalfDaySessionEnum_SECOND,
]);

Serializer<CreateLeaveRequestDtoHalfDaySessionEnum>
    _$createLeaveRequestDtoHalfDaySessionEnumSerializer =
    new _$CreateLeaveRequestDtoHalfDaySessionEnumSerializer();

class _$CreateLeaveRequestDtoHalfDaySessionEnumSerializer
    implements PrimitiveSerializer<CreateLeaveRequestDtoHalfDaySessionEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'FIRST': 'FIRST',
    'SECOND': 'SECOND',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'FIRST': 'FIRST',
    'SECOND': 'SECOND',
  };

  @override
  final Iterable<Type> types = const <Type>[
    CreateLeaveRequestDtoHalfDaySessionEnum
  ];
  @override
  final String wireName = 'CreateLeaveRequestDtoHalfDaySessionEnum';

  @override
  Object serialize(Serializers serializers,
          CreateLeaveRequestDtoHalfDaySessionEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  CreateLeaveRequestDtoHalfDaySessionEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      CreateLeaveRequestDtoHalfDaySessionEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$CreateLeaveRequestDto extends CreateLeaveRequestDto {
  @override
  final String leaveTypeId;
  @override
  final String fromDate;
  @override
  final String toDate;
  @override
  final bool? isHalfDay;
  @override
  final CreateLeaveRequestDtoHalfDaySessionEnum? halfDaySession;
  @override
  final String reason;
  @override
  final String? attachmentFileId;

  factory _$CreateLeaveRequestDto(
          [void Function(CreateLeaveRequestDtoBuilder)? updates]) =>
      (new CreateLeaveRequestDtoBuilder()..update(updates))._build();

  _$CreateLeaveRequestDto._(
      {required this.leaveTypeId,
      required this.fromDate,
      required this.toDate,
      this.isHalfDay,
      this.halfDaySession,
      required this.reason,
      this.attachmentFileId})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        leaveTypeId, r'CreateLeaveRequestDto', 'leaveTypeId');
    BuiltValueNullFieldError.checkNotNull(
        fromDate, r'CreateLeaveRequestDto', 'fromDate');
    BuiltValueNullFieldError.checkNotNull(
        toDate, r'CreateLeaveRequestDto', 'toDate');
    BuiltValueNullFieldError.checkNotNull(
        reason, r'CreateLeaveRequestDto', 'reason');
  }

  @override
  CreateLeaveRequestDto rebuild(
          void Function(CreateLeaveRequestDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CreateLeaveRequestDtoBuilder toBuilder() =>
      new CreateLeaveRequestDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CreateLeaveRequestDto &&
        leaveTypeId == other.leaveTypeId &&
        fromDate == other.fromDate &&
        toDate == other.toDate &&
        isHalfDay == other.isHalfDay &&
        halfDaySession == other.halfDaySession &&
        reason == other.reason &&
        attachmentFileId == other.attachmentFileId;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, leaveTypeId.hashCode);
    _$hash = $jc(_$hash, fromDate.hashCode);
    _$hash = $jc(_$hash, toDate.hashCode);
    _$hash = $jc(_$hash, isHalfDay.hashCode);
    _$hash = $jc(_$hash, halfDaySession.hashCode);
    _$hash = $jc(_$hash, reason.hashCode);
    _$hash = $jc(_$hash, attachmentFileId.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CreateLeaveRequestDto')
          ..add('leaveTypeId', leaveTypeId)
          ..add('fromDate', fromDate)
          ..add('toDate', toDate)
          ..add('isHalfDay', isHalfDay)
          ..add('halfDaySession', halfDaySession)
          ..add('reason', reason)
          ..add('attachmentFileId', attachmentFileId))
        .toString();
  }
}

class CreateLeaveRequestDtoBuilder
    implements Builder<CreateLeaveRequestDto, CreateLeaveRequestDtoBuilder> {
  _$CreateLeaveRequestDto? _$v;

  String? _leaveTypeId;
  String? get leaveTypeId => _$this._leaveTypeId;
  set leaveTypeId(String? leaveTypeId) => _$this._leaveTypeId = leaveTypeId;

  String? _fromDate;
  String? get fromDate => _$this._fromDate;
  set fromDate(String? fromDate) => _$this._fromDate = fromDate;

  String? _toDate;
  String? get toDate => _$this._toDate;
  set toDate(String? toDate) => _$this._toDate = toDate;

  bool? _isHalfDay;
  bool? get isHalfDay => _$this._isHalfDay;
  set isHalfDay(bool? isHalfDay) => _$this._isHalfDay = isHalfDay;

  CreateLeaveRequestDtoHalfDaySessionEnum? _halfDaySession;
  CreateLeaveRequestDtoHalfDaySessionEnum? get halfDaySession =>
      _$this._halfDaySession;
  set halfDaySession(CreateLeaveRequestDtoHalfDaySessionEnum? halfDaySession) =>
      _$this._halfDaySession = halfDaySession;

  String? _reason;
  String? get reason => _$this._reason;
  set reason(String? reason) => _$this._reason = reason;

  String? _attachmentFileId;
  String? get attachmentFileId => _$this._attachmentFileId;
  set attachmentFileId(String? attachmentFileId) =>
      _$this._attachmentFileId = attachmentFileId;

  CreateLeaveRequestDtoBuilder() {
    CreateLeaveRequestDto._defaults(this);
  }

  CreateLeaveRequestDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _leaveTypeId = $v.leaveTypeId;
      _fromDate = $v.fromDate;
      _toDate = $v.toDate;
      _isHalfDay = $v.isHalfDay;
      _halfDaySession = $v.halfDaySession;
      _reason = $v.reason;
      _attachmentFileId = $v.attachmentFileId;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CreateLeaveRequestDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$CreateLeaveRequestDto;
  }

  @override
  void update(void Function(CreateLeaveRequestDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CreateLeaveRequestDto build() => _build();

  _$CreateLeaveRequestDto _build() {
    final _$result = _$v ??
        new _$CreateLeaveRequestDto._(
            leaveTypeId: BuiltValueNullFieldError.checkNotNull(
                leaveTypeId, r'CreateLeaveRequestDto', 'leaveTypeId'),
            fromDate: BuiltValueNullFieldError.checkNotNull(
                fromDate, r'CreateLeaveRequestDto', 'fromDate'),
            toDate: BuiltValueNullFieldError.checkNotNull(
                toDate, r'CreateLeaveRequestDto', 'toDate'),
            isHalfDay: isHalfDay,
            halfDaySession: halfDaySession,
            reason: BuiltValueNullFieldError.checkNotNull(
                reason, r'CreateLeaveRequestDto', 'reason'),
            attachmentFileId: attachmentFileId);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
