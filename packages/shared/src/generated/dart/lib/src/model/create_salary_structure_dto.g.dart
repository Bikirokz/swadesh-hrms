// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_salary_structure_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CreateSalaryStructureDto extends CreateSalaryStructureDto {
  @override
  final String userId;
  @override
  final String effectiveFrom;
  @override
  final num basic;
  @override
  final num hra;
  @override
  final BuiltList<AllowanceItemDto>? otherAllowances;
  @override
  final bool? pfApplicable;
  @override
  final bool? esiApplicable;
  @override
  final bool? ptApplicable;
  @override
  final num? pfMonthly;
  @override
  final num? esiMonthly;
  @override
  final num? ptMonthly;
  @override
  final num? tdsMonthly;

  factory _$CreateSalaryStructureDto(
          [void Function(CreateSalaryStructureDtoBuilder)? updates]) =>
      (new CreateSalaryStructureDtoBuilder()..update(updates))._build();

  _$CreateSalaryStructureDto._(
      {required this.userId,
      required this.effectiveFrom,
      required this.basic,
      required this.hra,
      this.otherAllowances,
      this.pfApplicable,
      this.esiApplicable,
      this.ptApplicable,
      this.pfMonthly,
      this.esiMonthly,
      this.ptMonthly,
      this.tdsMonthly})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        userId, r'CreateSalaryStructureDto', 'userId');
    BuiltValueNullFieldError.checkNotNull(
        effectiveFrom, r'CreateSalaryStructureDto', 'effectiveFrom');
    BuiltValueNullFieldError.checkNotNull(
        basic, r'CreateSalaryStructureDto', 'basic');
    BuiltValueNullFieldError.checkNotNull(
        hra, r'CreateSalaryStructureDto', 'hra');
  }

  @override
  CreateSalaryStructureDto rebuild(
          void Function(CreateSalaryStructureDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CreateSalaryStructureDtoBuilder toBuilder() =>
      new CreateSalaryStructureDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CreateSalaryStructureDto &&
        userId == other.userId &&
        effectiveFrom == other.effectiveFrom &&
        basic == other.basic &&
        hra == other.hra &&
        otherAllowances == other.otherAllowances &&
        pfApplicable == other.pfApplicable &&
        esiApplicable == other.esiApplicable &&
        ptApplicable == other.ptApplicable &&
        pfMonthly == other.pfMonthly &&
        esiMonthly == other.esiMonthly &&
        ptMonthly == other.ptMonthly &&
        tdsMonthly == other.tdsMonthly;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, userId.hashCode);
    _$hash = $jc(_$hash, effectiveFrom.hashCode);
    _$hash = $jc(_$hash, basic.hashCode);
    _$hash = $jc(_$hash, hra.hashCode);
    _$hash = $jc(_$hash, otherAllowances.hashCode);
    _$hash = $jc(_$hash, pfApplicable.hashCode);
    _$hash = $jc(_$hash, esiApplicable.hashCode);
    _$hash = $jc(_$hash, ptApplicable.hashCode);
    _$hash = $jc(_$hash, pfMonthly.hashCode);
    _$hash = $jc(_$hash, esiMonthly.hashCode);
    _$hash = $jc(_$hash, ptMonthly.hashCode);
    _$hash = $jc(_$hash, tdsMonthly.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CreateSalaryStructureDto')
          ..add('userId', userId)
          ..add('effectiveFrom', effectiveFrom)
          ..add('basic', basic)
          ..add('hra', hra)
          ..add('otherAllowances', otherAllowances)
          ..add('pfApplicable', pfApplicable)
          ..add('esiApplicable', esiApplicable)
          ..add('ptApplicable', ptApplicable)
          ..add('pfMonthly', pfMonthly)
          ..add('esiMonthly', esiMonthly)
          ..add('ptMonthly', ptMonthly)
          ..add('tdsMonthly', tdsMonthly))
        .toString();
  }
}

class CreateSalaryStructureDtoBuilder
    implements
        Builder<CreateSalaryStructureDto, CreateSalaryStructureDtoBuilder> {
  _$CreateSalaryStructureDto? _$v;

  String? _userId;
  String? get userId => _$this._userId;
  set userId(String? userId) => _$this._userId = userId;

  String? _effectiveFrom;
  String? get effectiveFrom => _$this._effectiveFrom;
  set effectiveFrom(String? effectiveFrom) =>
      _$this._effectiveFrom = effectiveFrom;

  num? _basic;
  num? get basic => _$this._basic;
  set basic(num? basic) => _$this._basic = basic;

  num? _hra;
  num? get hra => _$this._hra;
  set hra(num? hra) => _$this._hra = hra;

  ListBuilder<AllowanceItemDto>? _otherAllowances;
  ListBuilder<AllowanceItemDto> get otherAllowances =>
      _$this._otherAllowances ??= new ListBuilder<AllowanceItemDto>();
  set otherAllowances(ListBuilder<AllowanceItemDto>? otherAllowances) =>
      _$this._otherAllowances = otherAllowances;

  bool? _pfApplicable;
  bool? get pfApplicable => _$this._pfApplicable;
  set pfApplicable(bool? pfApplicable) => _$this._pfApplicable = pfApplicable;

  bool? _esiApplicable;
  bool? get esiApplicable => _$this._esiApplicable;
  set esiApplicable(bool? esiApplicable) =>
      _$this._esiApplicable = esiApplicable;

  bool? _ptApplicable;
  bool? get ptApplicable => _$this._ptApplicable;
  set ptApplicable(bool? ptApplicable) => _$this._ptApplicable = ptApplicable;

  num? _pfMonthly;
  num? get pfMonthly => _$this._pfMonthly;
  set pfMonthly(num? pfMonthly) => _$this._pfMonthly = pfMonthly;

  num? _esiMonthly;
  num? get esiMonthly => _$this._esiMonthly;
  set esiMonthly(num? esiMonthly) => _$this._esiMonthly = esiMonthly;

  num? _ptMonthly;
  num? get ptMonthly => _$this._ptMonthly;
  set ptMonthly(num? ptMonthly) => _$this._ptMonthly = ptMonthly;

  num? _tdsMonthly;
  num? get tdsMonthly => _$this._tdsMonthly;
  set tdsMonthly(num? tdsMonthly) => _$this._tdsMonthly = tdsMonthly;

  CreateSalaryStructureDtoBuilder() {
    CreateSalaryStructureDto._defaults(this);
  }

  CreateSalaryStructureDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _userId = $v.userId;
      _effectiveFrom = $v.effectiveFrom;
      _basic = $v.basic;
      _hra = $v.hra;
      _otherAllowances = $v.otherAllowances?.toBuilder();
      _pfApplicable = $v.pfApplicable;
      _esiApplicable = $v.esiApplicable;
      _ptApplicable = $v.ptApplicable;
      _pfMonthly = $v.pfMonthly;
      _esiMonthly = $v.esiMonthly;
      _ptMonthly = $v.ptMonthly;
      _tdsMonthly = $v.tdsMonthly;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CreateSalaryStructureDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$CreateSalaryStructureDto;
  }

  @override
  void update(void Function(CreateSalaryStructureDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CreateSalaryStructureDto build() => _build();

  _$CreateSalaryStructureDto _build() {
    _$CreateSalaryStructureDto _$result;
    try {
      _$result = _$v ??
          new _$CreateSalaryStructureDto._(
              userId: BuiltValueNullFieldError.checkNotNull(
                  userId, r'CreateSalaryStructureDto', 'userId'),
              effectiveFrom: BuiltValueNullFieldError.checkNotNull(
                  effectiveFrom, r'CreateSalaryStructureDto', 'effectiveFrom'),
              basic: BuiltValueNullFieldError.checkNotNull(
                  basic, r'CreateSalaryStructureDto', 'basic'),
              hra: BuiltValueNullFieldError.checkNotNull(
                  hra, r'CreateSalaryStructureDto', 'hra'),
              otherAllowances: _otherAllowances?.build(),
              pfApplicable: pfApplicable,
              esiApplicable: esiApplicable,
              ptApplicable: ptApplicable,
              pfMonthly: pfMonthly,
              esiMonthly: esiMonthly,
              ptMonthly: ptMonthly,
              tdsMonthly: tdsMonthly);
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'otherAllowances';
        _otherAllowances?.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'CreateSalaryStructureDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
