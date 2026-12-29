// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_leave_type_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const UpdateLeaveTypeDtoAccrualFrequencyEnum
    _$updateLeaveTypeDtoAccrualFrequencyEnum_ANNUAL =
    const UpdateLeaveTypeDtoAccrualFrequencyEnum._('ANNUAL');
const UpdateLeaveTypeDtoAccrualFrequencyEnum
    _$updateLeaveTypeDtoAccrualFrequencyEnum_MONTHLY =
    const UpdateLeaveTypeDtoAccrualFrequencyEnum._('MONTHLY');

UpdateLeaveTypeDtoAccrualFrequencyEnum
    _$updateLeaveTypeDtoAccrualFrequencyEnumValueOf(String name) {
  switch (name) {
    case 'ANNUAL':
      return _$updateLeaveTypeDtoAccrualFrequencyEnum_ANNUAL;
    case 'MONTHLY':
      return _$updateLeaveTypeDtoAccrualFrequencyEnum_MONTHLY;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<UpdateLeaveTypeDtoAccrualFrequencyEnum>
    _$updateLeaveTypeDtoAccrualFrequencyEnumValues = new BuiltSet<
        UpdateLeaveTypeDtoAccrualFrequencyEnum>(const <UpdateLeaveTypeDtoAccrualFrequencyEnum>[
  _$updateLeaveTypeDtoAccrualFrequencyEnum_ANNUAL,
  _$updateLeaveTypeDtoAccrualFrequencyEnum_MONTHLY,
]);

Serializer<UpdateLeaveTypeDtoAccrualFrequencyEnum>
    _$updateLeaveTypeDtoAccrualFrequencyEnumSerializer =
    new _$UpdateLeaveTypeDtoAccrualFrequencyEnumSerializer();

class _$UpdateLeaveTypeDtoAccrualFrequencyEnumSerializer
    implements PrimitiveSerializer<UpdateLeaveTypeDtoAccrualFrequencyEnum> {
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
    UpdateLeaveTypeDtoAccrualFrequencyEnum
  ];
  @override
  final String wireName = 'UpdateLeaveTypeDtoAccrualFrequencyEnum';

  @override
  Object serialize(Serializers serializers,
          UpdateLeaveTypeDtoAccrualFrequencyEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  UpdateLeaveTypeDtoAccrualFrequencyEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      UpdateLeaveTypeDtoAccrualFrequencyEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$UpdateLeaveTypeDto extends UpdateLeaveTypeDto {
  @override
  final String? name;
  @override
  final num? annualQuota;
  @override
  final UpdateLeaveTypeDtoAccrualFrequencyEnum? accrualFrequency;
  @override
  final bool? isPaid;
  @override
  final bool? isQuotaLimited;
  @override
  final num? carryForwardMax;
  @override
  final bool? allowHalfDay;
  @override
  final num? requiresAttachmentAfterDays;

  factory _$UpdateLeaveTypeDto(
          [void Function(UpdateLeaveTypeDtoBuilder)? updates]) =>
      (new UpdateLeaveTypeDtoBuilder()..update(updates))._build();

  _$UpdateLeaveTypeDto._(
      {this.name,
      this.annualQuota,
      this.accrualFrequency,
      this.isPaid,
      this.isQuotaLimited,
      this.carryForwardMax,
      this.allowHalfDay,
      this.requiresAttachmentAfterDays})
      : super._();

  @override
  UpdateLeaveTypeDto rebuild(
          void Function(UpdateLeaveTypeDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  UpdateLeaveTypeDtoBuilder toBuilder() =>
      new UpdateLeaveTypeDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is UpdateLeaveTypeDto &&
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
    return (newBuiltValueToStringHelper(r'UpdateLeaveTypeDto')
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

class UpdateLeaveTypeDtoBuilder
    implements Builder<UpdateLeaveTypeDto, UpdateLeaveTypeDtoBuilder> {
  _$UpdateLeaveTypeDto? _$v;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  num? _annualQuota;
  num? get annualQuota => _$this._annualQuota;
  set annualQuota(num? annualQuota) => _$this._annualQuota = annualQuota;

  UpdateLeaveTypeDtoAccrualFrequencyEnum? _accrualFrequency;
  UpdateLeaveTypeDtoAccrualFrequencyEnum? get accrualFrequency =>
      _$this._accrualFrequency;
  set accrualFrequency(
          UpdateLeaveTypeDtoAccrualFrequencyEnum? accrualFrequency) =>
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

  UpdateLeaveTypeDtoBuilder() {
    UpdateLeaveTypeDto._defaults(this);
  }

  UpdateLeaveTypeDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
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
  void replace(UpdateLeaveTypeDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$UpdateLeaveTypeDto;
  }

  @override
  void update(void Function(UpdateLeaveTypeDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  UpdateLeaveTypeDto build() => _build();

  _$UpdateLeaveTypeDto _build() {
    final _$result = _$v ??
        new _$UpdateLeaveTypeDto._(
            name: name,
            annualQuota: annualQuota,
            accrualFrequency: accrualFrequency,
            isPaid: isPaid,
            isQuotaLimited: isQuotaLimited,
            carryForwardMax: carryForwardMax,
            allowHalfDay: allowHalfDay,
            requiresAttachmentAfterDays: requiresAttachmentAfterDays);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
