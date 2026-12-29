// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_payroll_adjustment_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const CreatePayrollAdjustmentDtoKindEnum
    _$createPayrollAdjustmentDtoKindEnum_EARNING =
    const CreatePayrollAdjustmentDtoKindEnum._('EARNING');
const CreatePayrollAdjustmentDtoKindEnum
    _$createPayrollAdjustmentDtoKindEnum_DEDUCTION =
    const CreatePayrollAdjustmentDtoKindEnum._('DEDUCTION');
const CreatePayrollAdjustmentDtoKindEnum
    _$createPayrollAdjustmentDtoKindEnum_PAID_DAYS =
    const CreatePayrollAdjustmentDtoKindEnum._('PAID_DAYS');

CreatePayrollAdjustmentDtoKindEnum _$createPayrollAdjustmentDtoKindEnumValueOf(
    String name) {
  switch (name) {
    case 'EARNING':
      return _$createPayrollAdjustmentDtoKindEnum_EARNING;
    case 'DEDUCTION':
      return _$createPayrollAdjustmentDtoKindEnum_DEDUCTION;
    case 'PAID_DAYS':
      return _$createPayrollAdjustmentDtoKindEnum_PAID_DAYS;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<CreatePayrollAdjustmentDtoKindEnum>
    _$createPayrollAdjustmentDtoKindEnumValues = new BuiltSet<
        CreatePayrollAdjustmentDtoKindEnum>(const <CreatePayrollAdjustmentDtoKindEnum>[
  _$createPayrollAdjustmentDtoKindEnum_EARNING,
  _$createPayrollAdjustmentDtoKindEnum_DEDUCTION,
  _$createPayrollAdjustmentDtoKindEnum_PAID_DAYS,
]);

Serializer<CreatePayrollAdjustmentDtoKindEnum>
    _$createPayrollAdjustmentDtoKindEnumSerializer =
    new _$CreatePayrollAdjustmentDtoKindEnumSerializer();

class _$CreatePayrollAdjustmentDtoKindEnumSerializer
    implements PrimitiveSerializer<CreatePayrollAdjustmentDtoKindEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'EARNING': 'EARNING',
    'DEDUCTION': 'DEDUCTION',
    'PAID_DAYS': 'PAID_DAYS',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'EARNING': 'EARNING',
    'DEDUCTION': 'DEDUCTION',
    'PAID_DAYS': 'PAID_DAYS',
  };

  @override
  final Iterable<Type> types = const <Type>[CreatePayrollAdjustmentDtoKindEnum];
  @override
  final String wireName = 'CreatePayrollAdjustmentDtoKindEnum';

  @override
  Object serialize(
          Serializers serializers, CreatePayrollAdjustmentDtoKindEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  CreatePayrollAdjustmentDtoKindEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      CreatePayrollAdjustmentDtoKindEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$CreatePayrollAdjustmentDto extends CreatePayrollAdjustmentDto {
  @override
  final String userId;
  @override
  final String? sourceRunId;
  @override
  final String? targetRunId;
  @override
  final CreatePayrollAdjustmentDtoKindEnum kind;
  @override
  final num? amount;
  @override
  final String? paidDaysDelta;
  @override
  final String reason;

  factory _$CreatePayrollAdjustmentDto(
          [void Function(CreatePayrollAdjustmentDtoBuilder)? updates]) =>
      (new CreatePayrollAdjustmentDtoBuilder()..update(updates))._build();

  _$CreatePayrollAdjustmentDto._(
      {required this.userId,
      this.sourceRunId,
      this.targetRunId,
      required this.kind,
      this.amount,
      this.paidDaysDelta,
      required this.reason})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        userId, r'CreatePayrollAdjustmentDto', 'userId');
    BuiltValueNullFieldError.checkNotNull(
        kind, r'CreatePayrollAdjustmentDto', 'kind');
    BuiltValueNullFieldError.checkNotNull(
        reason, r'CreatePayrollAdjustmentDto', 'reason');
  }

  @override
  CreatePayrollAdjustmentDto rebuild(
          void Function(CreatePayrollAdjustmentDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CreatePayrollAdjustmentDtoBuilder toBuilder() =>
      new CreatePayrollAdjustmentDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CreatePayrollAdjustmentDto &&
        userId == other.userId &&
        sourceRunId == other.sourceRunId &&
        targetRunId == other.targetRunId &&
        kind == other.kind &&
        amount == other.amount &&
        paidDaysDelta == other.paidDaysDelta &&
        reason == other.reason;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, userId.hashCode);
    _$hash = $jc(_$hash, sourceRunId.hashCode);
    _$hash = $jc(_$hash, targetRunId.hashCode);
    _$hash = $jc(_$hash, kind.hashCode);
    _$hash = $jc(_$hash, amount.hashCode);
    _$hash = $jc(_$hash, paidDaysDelta.hashCode);
    _$hash = $jc(_$hash, reason.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CreatePayrollAdjustmentDto')
          ..add('userId', userId)
          ..add('sourceRunId', sourceRunId)
          ..add('targetRunId', targetRunId)
          ..add('kind', kind)
          ..add('amount', amount)
          ..add('paidDaysDelta', paidDaysDelta)
          ..add('reason', reason))
        .toString();
  }
}

class CreatePayrollAdjustmentDtoBuilder
    implements
        Builder<CreatePayrollAdjustmentDto, CreatePayrollAdjustmentDtoBuilder> {
  _$CreatePayrollAdjustmentDto? _$v;

  String? _userId;
  String? get userId => _$this._userId;
  set userId(String? userId) => _$this._userId = userId;

  String? _sourceRunId;
  String? get sourceRunId => _$this._sourceRunId;
  set sourceRunId(String? sourceRunId) => _$this._sourceRunId = sourceRunId;

  String? _targetRunId;
  String? get targetRunId => _$this._targetRunId;
  set targetRunId(String? targetRunId) => _$this._targetRunId = targetRunId;

  CreatePayrollAdjustmentDtoKindEnum? _kind;
  CreatePayrollAdjustmentDtoKindEnum? get kind => _$this._kind;
  set kind(CreatePayrollAdjustmentDtoKindEnum? kind) => _$this._kind = kind;

  num? _amount;
  num? get amount => _$this._amount;
  set amount(num? amount) => _$this._amount = amount;

  String? _paidDaysDelta;
  String? get paidDaysDelta => _$this._paidDaysDelta;
  set paidDaysDelta(String? paidDaysDelta) =>
      _$this._paidDaysDelta = paidDaysDelta;

  String? _reason;
  String? get reason => _$this._reason;
  set reason(String? reason) => _$this._reason = reason;

  CreatePayrollAdjustmentDtoBuilder() {
    CreatePayrollAdjustmentDto._defaults(this);
  }

  CreatePayrollAdjustmentDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _userId = $v.userId;
      _sourceRunId = $v.sourceRunId;
      _targetRunId = $v.targetRunId;
      _kind = $v.kind;
      _amount = $v.amount;
      _paidDaysDelta = $v.paidDaysDelta;
      _reason = $v.reason;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CreatePayrollAdjustmentDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$CreatePayrollAdjustmentDto;
  }

  @override
  void update(void Function(CreatePayrollAdjustmentDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CreatePayrollAdjustmentDto build() => _build();

  _$CreatePayrollAdjustmentDto _build() {
    final _$result = _$v ??
        new _$CreatePayrollAdjustmentDto._(
            userId: BuiltValueNullFieldError.checkNotNull(
                userId, r'CreatePayrollAdjustmentDto', 'userId'),
            sourceRunId: sourceRunId,
            targetRunId: targetRunId,
            kind: BuiltValueNullFieldError.checkNotNull(
                kind, r'CreatePayrollAdjustmentDto', 'kind'),
            amount: amount,
            paidDaysDelta: paidDaysDelta,
            reason: BuiltValueNullFieldError.checkNotNull(
                reason, r'CreatePayrollAdjustmentDto', 'reason'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
