// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_leave_type_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const CreateLeaveTypeDtoAccrualFrequencyEnum
    _$createLeaveTypeDtoAccrualFrequencyEnum_ANNUAL =
    const CreateLeaveTypeDtoAccrualFrequencyEnum._('ANNUAL');
const CreateLeaveTypeDtoAccrualFrequencyEnum
    _$createLeaveTypeDtoAccrualFrequencyEnum_MONTHLY =
    const CreateLeaveTypeDtoAccrualFrequencyEnum._('MONTHLY');

CreateLeaveTypeDtoAccrualFrequencyEnum
    _$createLeaveTypeDtoAccrualFrequencyEnumValueOf(String name) {
  switch (name) {
    case 'ANNUAL':
      return _$createLeaveTypeDtoAccrualFrequencyEnum_ANNUAL;
    case 'MONTHLY':
      return _$createLeaveTypeDtoAccrualFrequencyEnum_MONTHLY;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<CreateLeaveTypeDtoAccrualFrequencyEnum>
    _$createLeaveTypeDtoAccrualFrequencyEnumValues = new BuiltSet<
        CreateLeaveTypeDtoAccrualFrequencyEnum>(const <CreateLeaveTypeDtoAccrualFrequencyEnum>[
  _$createLeaveTypeDtoAccrualFrequencyEnum_ANNUAL,
  _$createLeaveTypeDtoAccrualFrequencyEnum_MONTHLY,
]);

Serializer<CreateLeaveTypeDtoAccrualFrequencyEnum>
    _$createLeaveTypeDtoAccrualFrequencyEnumSerializer =
    new _$CreateLeaveTypeDtoAccrualFrequencyEnumSerializer();

class _$CreateLeaveTypeDtoAccrualFrequencyEnumSerializer
    implements PrimitiveSerializer<CreateLeaveTypeDtoAccrualFrequencyEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'ANNUAL': 'ANNUAL',
    'MONTHLY': 'MONTHLY',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'ANNUAL': 'ANNUAL',
    'MONTHLY': 'MONTHLY',
  };

  @override
  final Iterable<Type> types = const <Type>[
    CreateLeaveTypeDtoAccrualFrequencyEnum
  ];
  @override
  final String wireName = 'CreateLeaveTypeDtoAccrualFrequencyEnum';

  @override
  Object serialize(Serializers serializers,
          CreateLeaveTypeDtoAccrualFrequencyEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  CreateLeaveTypeDtoAccrualFrequencyEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      CreateLeaveTypeDtoAccrualFrequencyEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$CreateLeaveTypeDto extends CreateLeaveTypeDto {
  @override
  final String code;
  @override
  final String name;
  @override
  final num annualQuota;
  @override
  final CreateLeaveTypeDtoAccrualFrequencyEnum accrualFrequency;
  @override
  final bool isPaid;
  @override
  final bool isQuotaLimited;
  @override
  final num? carryForwardMax;
  @override
  final bool? allowHalfDay;
  @override
  final num? requiresAttachmentAfterDays;

  factory _$CreateLeaveTypeDto(
          [void Function(CreateLeaveTypeDtoBuilder)? updates]) =>
      (new CreateLeaveTypeDtoBuilder()..update(updates))._build();

  _$CreateLeaveTypeDto._(
      {required this.code,
      required this.name,
      required this.annualQuota,
      required this.accrualFrequency,
      required this.isPaid,
      required this.isQuotaLimited,
      this.carryForwardMax,
      this.allowHalfDay,
      this.requiresAttachmentAfterDays})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(code, r'CreateLeaveTypeDto', 'code');
    BuiltValueNullFieldError.checkNotNull(name, r'CreateLeaveTypeDto', 'name');
    BuiltValueNullFieldError.checkNotNull(
        annualQuota, r'CreateLeaveTypeDto', 'annualQuota');
    BuiltValueNullFieldError.checkNotNull(
        accrualFrequency, r'CreateLeaveTypeDto', 'accrualFrequency');
    BuiltValueNullFieldError.checkNotNull(
        isPaid, r'CreateLeaveTypeDto', 'isPaid');
    BuiltValueNullFieldError.checkNotNull(
        isQuotaLimited, r'CreateLeaveTypeDto', 'isQuotaLimited');
  }

  @override
  CreateLeaveTypeDto rebuild(
          void Function(CreateLeaveTypeDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CreateLeaveTypeDtoBuilder toBuilder() =>
      new CreateLeaveTypeDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CreateLeaveTypeDto &&
        code == other.code &&
        name == other.name &&
        annualQuota == other.annualQuota &&
        accrualFrequency == other.accrualFrequency &&
        isPaid == other.isPaid &&
        isQuotaLimited == other.isQuotaLimited &&
        carryForwardMax == other.carryForwardMax &&
        allowHalfDay == other.allowHalfDay &&
        requiresAttachmentAfterDays == other.requiresAttachmentAfterDays;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, code.hashCode);
    _$hash = $jc(_$hash, name.hashCode);
    _$hash = $jc(_$hash, annualQuota.hashCode);
    _$hash = $jc(_$hash, accrualFrequency.hashCode);
    _$hash = $jc(_$hash, isPaid.hashCode);
    _$hash = $jc(_$hash, isQuotaLimited.hashCode);
    _$hash = $jc(_$hash, carryForwardMax.hashCode);
    _$hash = $jc(_$hash, allowHalfDay.hashCode);
    _$hash = $jc(_$hash, requiresAttachmentAfterDays.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CreateLeaveTypeDto')
          ..add('code', code)
          ..add('name', name)
          ..add('annualQuota', annualQuota)
          ..add('accrualFrequency', accrualFrequency)
          ..add('isPaid', isPaid)
          ..add('isQuotaLimited', isQuotaLimited)
          ..add('carryForwardMax', carryForwardMax)
          ..add('allowHalfDay', allowHalfDay)
          ..add('requiresAttachmentAfterDays', requiresAttachmentAfterDays))
        .toString();
  }
}

class CreateLeaveTypeDtoBuilder
    implements Builder<CreateLeaveTypeDto, CreateLeaveTypeDtoBuilder> {
  _$CreateLeaveTypeDto? _$v;

  String? _code;
  String? get code => _$this._code;
  set code(String? code) => _$this._code = code;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  num? _annualQuota;
  num? get annualQuota => _$this._annualQuota;
  set annualQuota(num? annualQuota) => _$this._annualQuota = annualQuota;

  CreateLeaveTypeDtoAccrualFrequencyEnum? _accrualFrequency;
  CreateLeaveTypeDtoAccrualFrequencyEnum? get accrualFrequency =>
      _$this._accrualFrequency;
  set accrualFrequency(
          CreateLeaveTypeDtoAccrualFrequencyEnum? accrualFrequency) =>
      _$this._accrualFrequency = accrualFrequency;

  bool? _isPaid;
  bool? get isPaid => _$this._isPaid;
  set isPaid(bool? isPaid) => _$this._isPaid = isPaid;

  bool? _isQuotaLimited;
  bool? get isQuotaLimited => _$this._isQuotaLimited;
  set isQuotaLimited(bool? isQuotaLimited) =>
      _$this._isQuotaLimited = isQuotaLimited;

  num? _carryForwardMax;
  num? get carryForwardMax => _$this._carryForwardMax;
  set carryForwardMax(num? carryForwardMax) =>
      _$this._carryForwardMax = carryForwardMax;

  bool? _allowHalfDay;
  bool? get allowHalfDay => _$this._allowHalfDay;
  set allowHalfDay(bool? allowHalfDay) => _$this._allowHalfDay = allowHalfDay;

  num? _requiresAttachmentAfterDays;
  num? get requiresAttachmentAfterDays => _$this._requiresAttachmentAfterDays;
  set requiresAttachmentAfterDays(num? requiresAttachmentAfterDays) =>
      _$this._requiresAttachmentAfterDays = requiresAttachmentAfterDays;

  CreateLeaveTypeDtoBuilder() {
    CreateLeaveTypeDto._defaults(this);
  }

  CreateLeaveTypeDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _code = $v.code;
      _name = $v.name;
      _annualQuota = $v.annualQuota;
      _accrualFrequency = $v.accrualFrequency;
      _isPaid = $v.isPaid;
      _isQuotaLimited = $v.isQuotaLimited;
      _carryForwardMax = $v.carryForwardMax;
      _allowHalfDay = $v.allowHalfDay;
      _requiresAttachmentAfterDays = $v.requiresAttachmentAfterDays;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CreateLeaveTypeDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$CreateLeaveTypeDto;
  }

  @override
  void update(void Function(CreateLeaveTypeDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CreateLeaveTypeDto build() => _build();

  _$CreateLeaveTypeDto _build() {
    final _$result = _$v ??
        new _$CreateLeaveTypeDto._(
            code: BuiltValueNullFieldError.checkNotNull(
                code, r'CreateLeaveTypeDto', 'code'),
            name: BuiltValueNullFieldError.checkNotNull(
                name, r'CreateLeaveTypeDto', 'name'),
            annualQuota: BuiltValueNullFieldError.checkNotNull(
                annualQuota, r'CreateLeaveTypeDto', 'annualQuota'),
            accrualFrequency: BuiltValueNullFieldError.checkNotNull(
                accrualFrequency, r'CreateLeaveTypeDto', 'accrualFrequency'),
            isPaid: BuiltValueNullFieldError.checkNotNull(
                isPaid, r'CreateLeaveTypeDto', 'isPaid'),
            isQuotaLimited: BuiltValueNullFieldError.checkNotNull(
                isQuotaLimited, r'CreateLeaveTypeDto', 'isQuotaLimited'),
            carryForwardMax: carryForwardMax,
            allowHalfDay: allowHalfDay,
            requiresAttachmentAfterDays: requiresAttachmentAfterDays);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
