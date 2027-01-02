// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'hr_dashboard_payroll_summary_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const HrDashboardPayrollSummaryDtoStatusEnum
    _$hrDashboardPayrollSummaryDtoStatusEnum_DRAFT =
    const HrDashboardPayrollSummaryDtoStatusEnum._('DRAFT');
const HrDashboardPayrollSummaryDtoStatusEnum
    _$hrDashboardPayrollSummaryDtoStatusEnum_LOCKED =
    const HrDashboardPayrollSummaryDtoStatusEnum._('LOCKED');
const HrDashboardPayrollSummaryDtoStatusEnum
    _$hrDashboardPayrollSummaryDtoStatusEnum_PUBLISHED =
    const HrDashboardPayrollSummaryDtoStatusEnum._('PUBLISHED');

HrDashboardPayrollSummaryDtoStatusEnum
    _$hrDashboardPayrollSummaryDtoStatusEnumValueOf(String name) {
  switch (name) {
    case 'DRAFT':
      return _$hrDashboardPayrollSummaryDtoStatusEnum_DRAFT;
    case 'LOCKED':
      return _$hrDashboardPayrollSummaryDtoStatusEnum_LOCKED;
    case 'PUBLISHED':
      return _$hrDashboardPayrollSummaryDtoStatusEnum_PUBLISHED;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<HrDashboardPayrollSummaryDtoStatusEnum>
    _$hrDashboardPayrollSummaryDtoStatusEnumValues = new BuiltSet<
        HrDashboardPayrollSummaryDtoStatusEnum>(const <HrDashboardPayrollSummaryDtoStatusEnum>[
  _$hrDashboardPayrollSummaryDtoStatusEnum_DRAFT,
  _$hrDashboardPayrollSummaryDtoStatusEnum_LOCKED,
  _$hrDashboardPayrollSummaryDtoStatusEnum_PUBLISHED,
]);

const HrDashboardPayrollSummaryDtoScopeEnum
    _$hrDashboardPayrollSummaryDtoScopeEnum_AGGREGATES_ONLY =
    const HrDashboardPayrollSummaryDtoScopeEnum._('AGGREGATES_ONLY');
const HrDashboardPayrollSummaryDtoScopeEnum
    _$hrDashboardPayrollSummaryDtoScopeEnum_FULL =
    const HrDashboardPayrollSummaryDtoScopeEnum._('FULL');

HrDashboardPayrollSummaryDtoScopeEnum
    _$hrDashboardPayrollSummaryDtoScopeEnumValueOf(String name) {
  switch (name) {
    case 'AGGREGATES_ONLY':
      return _$hrDashboardPayrollSummaryDtoScopeEnum_AGGREGATES_ONLY;
    case 'FULL':
      return _$hrDashboardPayrollSummaryDtoScopeEnum_FULL;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<HrDashboardPayrollSummaryDtoScopeEnum>
    _$hrDashboardPayrollSummaryDtoScopeEnumValues = new BuiltSet<
        HrDashboardPayrollSummaryDtoScopeEnum>(const <HrDashboardPayrollSummaryDtoScopeEnum>[
  _$hrDashboardPayrollSummaryDtoScopeEnum_AGGREGATES_ONLY,
  _$hrDashboardPayrollSummaryDtoScopeEnum_FULL,
]);

Serializer<HrDashboardPayrollSummaryDtoStatusEnum>
    _$hrDashboardPayrollSummaryDtoStatusEnumSerializer =
    new _$HrDashboardPayrollSummaryDtoStatusEnumSerializer();
Serializer<HrDashboardPayrollSummaryDtoScopeEnum>
    _$hrDashboardPayrollSummaryDtoScopeEnumSerializer =
    new _$HrDashboardPayrollSummaryDtoScopeEnumSerializer();

class _$HrDashboardPayrollSummaryDtoStatusEnumSerializer
    implements PrimitiveSerializer<HrDashboardPayrollSummaryDtoStatusEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'DRAFT': 'DRAFT',
    'LOCKED': 'LOCKED',
    'PUBLISHED': 'PUBLISHED',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'DRAFT': 'DRAFT',
    'LOCKED': 'LOCKED',
    'PUBLISHED': 'PUBLISHED',
  };

  @override
  final Iterable<Type> types = const <Type>[
    HrDashboardPayrollSummaryDtoStatusEnum
  ];
  @override
  final String wireName = 'HrDashboardPayrollSummaryDtoStatusEnum';

  @override
  Object serialize(Serializers serializers,
          HrDashboardPayrollSummaryDtoStatusEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  HrDashboardPayrollSummaryDtoStatusEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      HrDashboardPayrollSummaryDtoStatusEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$HrDashboardPayrollSummaryDtoScopeEnumSerializer
    implements PrimitiveSerializer<HrDashboardPayrollSummaryDtoScopeEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'AGGREGATES_ONLY': 'AGGREGATES_ONLY',
    'FULL': 'FULL',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'AGGREGATES_ONLY': 'AGGREGATES_ONLY',
    'FULL': 'FULL',
  };

  @override
  final Iterable<Type> types = const <Type>[
    HrDashboardPayrollSummaryDtoScopeEnum
  ];
  @override
  final String wireName = 'HrDashboardPayrollSummaryDtoScopeEnum';

  @override
  Object serialize(
          Serializers serializers, HrDashboardPayrollSummaryDtoScopeEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  HrDashboardPayrollSummaryDtoScopeEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      HrDashboardPayrollSummaryDtoScopeEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$HrDashboardPayrollSummaryDto extends HrDashboardPayrollSummaryDto {
  @override
  final String runId;
  @override
  final num year;
  @override
  final num month;
  @override
  final String periodLabel;
  @override
  final HrDashboardPayrollSummaryDtoStatusEnum status;
  @override
  final bool isProvisional;
  @override
  final HrDashboardPayrollSummaryDtoScopeEnum scope;
  @override
  final String currency;
  @override
  final num headcount;
  @override
  final num totalGrossPaise;
  @override
  final num totalDeductionsPaise;
  @override
  final num totalReimbursementsAddedPaise;
  @override
  final num totalNetPayablePaise;
  @override
  final num paidNetPaise;
  @override
  final num unpaidNetPaise;

  factory _$HrDashboardPayrollSummaryDto(
          [void Function(HrDashboardPayrollSummaryDtoBuilder)? updates]) =>
      (new HrDashboardPayrollSummaryDtoBuilder()..update(updates))._build();

  _$HrDashboardPayrollSummaryDto._(
      {required this.runId,
      required this.year,
      required this.month,
      required this.periodLabel,
      required this.status,
      required this.isProvisional,
      required this.scope,
      required this.currency,
      required this.headcount,
      required this.totalGrossPaise,
      required this.totalDeductionsPaise,
      required this.totalReimbursementsAddedPaise,
      required this.totalNetPayablePaise,
      required this.paidNetPaise,
      required this.unpaidNetPaise})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        runId, r'HrDashboardPayrollSummaryDto', 'runId');
    BuiltValueNullFieldError.checkNotNull(
        year, r'HrDashboardPayrollSummaryDto', 'year');
    BuiltValueNullFieldError.checkNotNull(
        month, r'HrDashboardPayrollSummaryDto', 'month');
    BuiltValueNullFieldError.checkNotNull(
        periodLabel, r'HrDashboardPayrollSummaryDto', 'periodLabel');
    BuiltValueNullFieldError.checkNotNull(
        status, r'HrDashboardPayrollSummaryDto', 'status');
    BuiltValueNullFieldError.checkNotNull(
        isProvisional, r'HrDashboardPayrollSummaryDto', 'isProvisional');
    BuiltValueNullFieldError.checkNotNull(
        scope, r'HrDashboardPayrollSummaryDto', 'scope');
    BuiltValueNullFieldError.checkNotNull(
        currency, r'HrDashboardPayrollSummaryDto', 'currency');
    BuiltValueNullFieldError.checkNotNull(
        headcount, r'HrDashboardPayrollSummaryDto', 'headcount');
    BuiltValueNullFieldError.checkNotNull(
        totalGrossPaise, r'HrDashboardPayrollSummaryDto', 'totalGrossPaise');
    BuiltValueNullFieldError.checkNotNull(totalDeductionsPaise,
        r'HrDashboardPayrollSummaryDto', 'totalDeductionsPaise');
    BuiltValueNullFieldError.checkNotNull(totalReimbursementsAddedPaise,
        r'HrDashboardPayrollSummaryDto', 'totalReimbursementsAddedPaise');
    BuiltValueNullFieldError.checkNotNull(totalNetPayablePaise,
        r'HrDashboardPayrollSummaryDto', 'totalNetPayablePaise');
    BuiltValueNullFieldError.checkNotNull(
        paidNetPaise, r'HrDashboardPayrollSummaryDto', 'paidNetPaise');
    BuiltValueNullFieldError.checkNotNull(
        unpaidNetPaise, r'HrDashboardPayrollSummaryDto', 'unpaidNetPaise');
  }

  @override
  HrDashboardPayrollSummaryDto rebuild(
          void Function(HrDashboardPayrollSummaryDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  HrDashboardPayrollSummaryDtoBuilder toBuilder() =>
      new HrDashboardPayrollSummaryDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is HrDashboardPayrollSummaryDto &&
        runId == other.runId &&
        year == other.year &&
        month == other.month &&
        periodLabel == other.periodLabel &&
        status == other.status &&
        isProvisional == other.isProvisional &&
        scope == other.scope &&
        currency == other.currency &&
        headcount == other.headcount &&
        totalGrossPaise == other.totalGrossPaise &&
        totalDeductionsPaise == other.totalDeductionsPaise &&
        totalReimbursementsAddedPaise == other.totalReimbursementsAddedPaise &&
        totalNetPayablePaise == other.totalNetPayablePaise &&
        paidNetPaise == other.paidNetPaise &&
        unpaidNetPaise == other.unpaidNetPaise;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, runId.hashCode);
    _$hash = $jc(_$hash, year.hashCode);
    _$hash = $jc(_$hash, month.hashCode);
    _$hash = $jc(_$hash, periodLabel.hashCode);
    _$hash = $jc(_$hash, status.hashCode);
    _$hash = $jc(_$hash, isProvisional.hashCode);
    _$hash = $jc(_$hash, scope.hashCode);
    _$hash = $jc(_$hash, currency.hashCode);
    _$hash = $jc(_$hash, headcount.hashCode);
    _$hash = $jc(_$hash, totalGrossPaise.hashCode);
    _$hash = $jc(_$hash, totalDeductionsPaise.hashCode);
    _$hash = $jc(_$hash, totalReimbursementsAddedPaise.hashCode);
    _$hash = $jc(_$hash, totalNetPayablePaise.hashCode);
    _$hash = $jc(_$hash, paidNetPaise.hashCode);
    _$hash = $jc(_$hash, unpaidNetPaise.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'HrDashboardPayrollSummaryDto')
          ..add('runId', runId)
          ..add('year', year)
          ..add('month', month)
          ..add('periodLabel', periodLabel)
          ..add('status', status)
          ..add('isProvisional', isProvisional)
          ..add('scope', scope)
          ..add('currency', currency)
          ..add('headcount', headcount)
          ..add('totalGrossPaise', totalGrossPaise)
          ..add('totalDeductionsPaise', totalDeductionsPaise)
          ..add('totalReimbursementsAddedPaise', totalReimbursementsAddedPaise)
          ..add('totalNetPayablePaise', totalNetPayablePaise)
          ..add('paidNetPaise', paidNetPaise)
          ..add('unpaidNetPaise', unpaidNetPaise))
        .toString();
  }
}

class HrDashboardPayrollSummaryDtoBuilder
    implements
        Builder<HrDashboardPayrollSummaryDto,
            HrDashboardPayrollSummaryDtoBuilder> {
  _$HrDashboardPayrollSummaryDto? _$v;

  String? _runId;
  String? get runId => _$this._runId;
  set runId(String? runId) => _$this._runId = runId;

  num? _year;
  num? get year => _$this._year;
  set year(num? year) => _$this._year = year;

  num? _month;
  num? get month => _$this._month;
  set month(num? month) => _$this._month = month;

  String? _periodLabel;
  String? get periodLabel => _$this._periodLabel;
  set periodLabel(String? periodLabel) => _$this._periodLabel = periodLabel;

  HrDashboardPayrollSummaryDtoStatusEnum? _status;
  HrDashboardPayrollSummaryDtoStatusEnum? get status => _$this._status;
  set status(HrDashboardPayrollSummaryDtoStatusEnum? status) =>
      _$this._status = status;

  bool? _isProvisional;
  bool? get isProvisional => _$this._isProvisional;
  set isProvisional(bool? isProvisional) =>
      _$this._isProvisional = isProvisional;

  HrDashboardPayrollSummaryDtoScopeEnum? _scope;
  HrDashboardPayrollSummaryDtoScopeEnum? get scope => _$this._scope;
  set scope(HrDashboardPayrollSummaryDtoScopeEnum? scope) =>
      _$this._scope = scope;

  String? _currency;
  String? get currency => _$this._currency;
  set currency(String? currency) => _$this._currency = currency;

  num? _headcount;
  num? get headcount => _$this._headcount;
  set headcount(num? headcount) => _$this._headcount = headcount;

  num? _totalGrossPaise;
  num? get totalGrossPaise => _$this._totalGrossPaise;
  set totalGrossPaise(num? totalGrossPaise) =>
      _$this._totalGrossPaise = totalGrossPaise;

  num? _totalDeductionsPaise;
  num? get totalDeductionsPaise => _$this._totalDeductionsPaise;
  set totalDeductionsPaise(num? totalDeductionsPaise) =>
      _$this._totalDeductionsPaise = totalDeductionsPaise;

  num? _totalReimbursementsAddedPaise;
  num? get totalReimbursementsAddedPaise =>
      _$this._totalReimbursementsAddedPaise;
  set totalReimbursementsAddedPaise(num? totalReimbursementsAddedPaise) =>
      _$this._totalReimbursementsAddedPaise = totalReimbursementsAddedPaise;

  num? _totalNetPayablePaise;
  num? get totalNetPayablePaise => _$this._totalNetPayablePaise;
  set totalNetPayablePaise(num? totalNetPayablePaise) =>
      _$this._totalNetPayablePaise = totalNetPayablePaise;

  num? _paidNetPaise;
  num? get paidNetPaise => _$this._paidNetPaise;
  set paidNetPaise(num? paidNetPaise) => _$this._paidNetPaise = paidNetPaise;

  num? _unpaidNetPaise;
  num? get unpaidNetPaise => _$this._unpaidNetPaise;
  set unpaidNetPaise(num? unpaidNetPaise) =>
      _$this._unpaidNetPaise = unpaidNetPaise;

  HrDashboardPayrollSummaryDtoBuilder() {
    HrDashboardPayrollSummaryDto._defaults(this);
  }

  HrDashboardPayrollSummaryDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _runId = $v.runId;
      _year = $v.year;
      _month = $v.month;
      _periodLabel = $v.periodLabel;
      _status = $v.status;
      _isProvisional = $v.isProvisional;
      _scope = $v.scope;
      _currency = $v.currency;
      _headcount = $v.headcount;
      _totalGrossPaise = $v.totalGrossPaise;
      _totalDeductionsPaise = $v.totalDeductionsPaise;
      _totalReimbursementsAddedPaise = $v.totalReimbursementsAddedPaise;
      _totalNetPayablePaise = $v.totalNetPayablePaise;
      _paidNetPaise = $v.paidNetPaise;
      _unpaidNetPaise = $v.unpaidNetPaise;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(HrDashboardPayrollSummaryDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$HrDashboardPayrollSummaryDto;
  }

  @override
  void update(void Function(HrDashboardPayrollSummaryDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  HrDashboardPayrollSummaryDto build() => _build();

  _$HrDashboardPayrollSummaryDto _build() {
    final _$result = _$v ??
        new _$HrDashboardPayrollSummaryDto._(
            runId: BuiltValueNullFieldError.checkNotNull(
                runId, r'HrDashboardPayrollSummaryDto', 'runId'),
            year: BuiltValueNullFieldError.checkNotNull(
                year, r'HrDashboardPayrollSummaryDto', 'year'),
            month: BuiltValueNullFieldError.checkNotNull(
                month, r'HrDashboardPayrollSummaryDto', 'month'),
            periodLabel: BuiltValueNullFieldError.checkNotNull(
                periodLabel, r'HrDashboardPayrollSummaryDto', 'periodLabel'),
            status: BuiltValueNullFieldError.checkNotNull(
                status, r'HrDashboardPayrollSummaryDto', 'status'),
            isProvisional: BuiltValueNullFieldError.checkNotNull(
                isProvisional, r'HrDashboardPayrollSummaryDto', 'isProvisional'),
            scope: BuiltValueNullFieldError.checkNotNull(
                scope, r'HrDashboardPayrollSummaryDto', 'scope'),
            currency: BuiltValueNullFieldError.checkNotNull(
                currency, r'HrDashboardPayrollSummaryDto', 'currency'),
            headcount: BuiltValueNullFieldError.checkNotNull(headcount, r'HrDashboardPayrollSummaryDto', 'headcount'),
            totalGrossPaise: BuiltValueNullFieldError.checkNotNull(totalGrossPaise, r'HrDashboardPayrollSummaryDto', 'totalGrossPaise'),
            totalDeductionsPaise: BuiltValueNullFieldError.checkNotNull(totalDeductionsPaise, r'HrDashboardPayrollSummaryDto', 'totalDeductionsPaise'),
            totalReimbursementsAddedPaise: BuiltValueNullFieldError.checkNotNull(totalReimbursementsAddedPaise, r'HrDashboardPayrollSummaryDto', 'totalReimbursementsAddedPaise'),
            totalNetPayablePaise: BuiltValueNullFieldError.checkNotNull(totalNetPayablePaise, r'HrDashboardPayrollSummaryDto', 'totalNetPayablePaise'),
            paidNetPaise: BuiltValueNullFieldError.checkNotNull(paidNetPaise, r'HrDashboardPayrollSummaryDto', 'paidNetPaise'),
            unpaidNetPaise: BuiltValueNullFieldError.checkNotNull(unpaidNetPaise, r'HrDashboardPayrollSummaryDto', 'unpaidNetPaise'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
