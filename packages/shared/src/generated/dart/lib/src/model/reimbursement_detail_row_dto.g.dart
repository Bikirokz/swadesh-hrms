// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'reimbursement_detail_row_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const ReimbursementDetailRowDtoStatusEnum
    _$reimbursementDetailRowDtoStatusEnum_DRAFT =
    const ReimbursementDetailRowDtoStatusEnum._('DRAFT');
const ReimbursementDetailRowDtoStatusEnum
    _$reimbursementDetailRowDtoStatusEnum_SUBMITTED =
    const ReimbursementDetailRowDtoStatusEnum._('SUBMITTED');
const ReimbursementDetailRowDtoStatusEnum
    _$reimbursementDetailRowDtoStatusEnum_MANAGER_APPROVED =
    const ReimbursementDetailRowDtoStatusEnum._('MANAGER_APPROVED');
const ReimbursementDetailRowDtoStatusEnum
    _$reimbursementDetailRowDtoStatusEnum_APPROVED =
    const ReimbursementDetailRowDtoStatusEnum._('APPROVED');
const ReimbursementDetailRowDtoStatusEnum
    _$reimbursementDetailRowDtoStatusEnum_REJECTED =
    const ReimbursementDetailRowDtoStatusEnum._('REJECTED');
const ReimbursementDetailRowDtoStatusEnum
    _$reimbursementDetailRowDtoStatusEnum_PAID =
    const ReimbursementDetailRowDtoStatusEnum._('PAID');
const ReimbursementDetailRowDtoStatusEnum
    _$reimbursementDetailRowDtoStatusEnum_CANCELLED =
    const ReimbursementDetailRowDtoStatusEnum._('CANCELLED');

ReimbursementDetailRowDtoStatusEnum
    _$reimbursementDetailRowDtoStatusEnumValueOf(String name) {
  switch (name) {
    case 'DRAFT':
      return _$reimbursementDetailRowDtoStatusEnum_DRAFT;
    case 'SUBMITTED':
      return _$reimbursementDetailRowDtoStatusEnum_SUBMITTED;
    case 'MANAGER_APPROVED':
      return _$reimbursementDetailRowDtoStatusEnum_MANAGER_APPROVED;
    case 'APPROVED':
      return _$reimbursementDetailRowDtoStatusEnum_APPROVED;
    case 'REJECTED':
      return _$reimbursementDetailRowDtoStatusEnum_REJECTED;
    case 'PAID':
      return _$reimbursementDetailRowDtoStatusEnum_PAID;
    case 'CANCELLED':
      return _$reimbursementDetailRowDtoStatusEnum_CANCELLED;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<ReimbursementDetailRowDtoStatusEnum>
    _$reimbursementDetailRowDtoStatusEnumValues = new BuiltSet<
        ReimbursementDetailRowDtoStatusEnum>(const <ReimbursementDetailRowDtoStatusEnum>[
  _$reimbursementDetailRowDtoStatusEnum_DRAFT,
  _$reimbursementDetailRowDtoStatusEnum_SUBMITTED,
  _$reimbursementDetailRowDtoStatusEnum_MANAGER_APPROVED,
  _$reimbursementDetailRowDtoStatusEnum_APPROVED,
  _$reimbursementDetailRowDtoStatusEnum_REJECTED,
  _$reimbursementDetailRowDtoStatusEnum_PAID,
  _$reimbursementDetailRowDtoStatusEnum_CANCELLED,
]);

const ReimbursementDetailRowDtoPaymentRouteEnum
    _$reimbursementDetailRowDtoPaymentRouteEnum_unpaid =
    const ReimbursementDetailRowDtoPaymentRouteEnum._('unpaid');
const ReimbursementDetailRowDtoPaymentRouteEnum
    _$reimbursementDetailRowDtoPaymentRouteEnum_manual =
    const ReimbursementDetailRowDtoPaymentRouteEnum._('manual');
const ReimbursementDetailRowDtoPaymentRouteEnum
    _$reimbursementDetailRowDtoPaymentRouteEnum_payroll =
    const ReimbursementDetailRowDtoPaymentRouteEnum._('payroll');

ReimbursementDetailRowDtoPaymentRouteEnum
    _$reimbursementDetailRowDtoPaymentRouteEnumValueOf(String name) {
  switch (name) {
    case 'unpaid':
      return _$reimbursementDetailRowDtoPaymentRouteEnum_unpaid;
    case 'manual':
      return _$reimbursementDetailRowDtoPaymentRouteEnum_manual;
    case 'payroll':
      return _$reimbursementDetailRowDtoPaymentRouteEnum_payroll;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<ReimbursementDetailRowDtoPaymentRouteEnum>
    _$reimbursementDetailRowDtoPaymentRouteEnumValues = new BuiltSet<
        ReimbursementDetailRowDtoPaymentRouteEnum>(const <ReimbursementDetailRowDtoPaymentRouteEnum>[
  _$reimbursementDetailRowDtoPaymentRouteEnum_unpaid,
  _$reimbursementDetailRowDtoPaymentRouteEnum_manual,
  _$reimbursementDetailRowDtoPaymentRouteEnum_payroll,
]);

Serializer<ReimbursementDetailRowDtoStatusEnum>
    _$reimbursementDetailRowDtoStatusEnumSerializer =
    new _$ReimbursementDetailRowDtoStatusEnumSerializer();
Serializer<ReimbursementDetailRowDtoPaymentRouteEnum>
    _$reimbursementDetailRowDtoPaymentRouteEnumSerializer =
    new _$ReimbursementDetailRowDtoPaymentRouteEnumSerializer();

class _$ReimbursementDetailRowDtoStatusEnumSerializer
    implements PrimitiveSerializer<ReimbursementDetailRowDtoStatusEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'DRAFT': 'DRAFT',
    'SUBMITTED': 'SUBMITTED',
    'MANAGER_APPROVED': 'MANAGER_APPROVED',
    'APPROVED': 'APPROVED',
    'REJECTED': 'REJECTED',
    'PAID': 'PAID',
    'CANCELLED': 'CANCELLED',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'DRAFT': 'DRAFT',
    'SUBMITTED': 'SUBMITTED',
    'MANAGER_APPROVED': 'MANAGER_APPROVED',
    'APPROVED': 'APPROVED',
    'REJECTED': 'REJECTED',
    'PAID': 'PAID',
    'CANCELLED': 'CANCELLED',
  };

  @override
  final Iterable<Type> types = const <Type>[
    ReimbursementDetailRowDtoStatusEnum
  ];
  @override
  final String wireName = 'ReimbursementDetailRowDtoStatusEnum';

  @override
  Object serialize(
          Serializers serializers, ReimbursementDetailRowDtoStatusEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  ReimbursementDetailRowDtoStatusEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      ReimbursementDetailRowDtoStatusEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$ReimbursementDetailRowDtoPaymentRouteEnumSerializer
    implements PrimitiveSerializer<ReimbursementDetailRowDtoPaymentRouteEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'unpaid': 'unpaid',
    'manual': 'manual',
    'payroll': 'payroll',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'unpaid': 'unpaid',
    'manual': 'manual',
    'payroll': 'payroll',
  };

  @override
  final Iterable<Type> types = const <Type>[
    ReimbursementDetailRowDtoPaymentRouteEnum
  ];
  @override
  final String wireName = 'ReimbursementDetailRowDtoPaymentRouteEnum';

  @override
  Object serialize(Serializers serializers,
          ReimbursementDetailRowDtoPaymentRouteEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  ReimbursementDetailRowDtoPaymentRouteEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      ReimbursementDetailRowDtoPaymentRouteEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$ReimbursementDetailRowDto extends ReimbursementDetailRowDto {
  @override
  final String claimNo;
  @override
  final String employeeCode;
  @override
  final String employeeName;
  @override
  final String departmentName;
  @override
  final String fromDate;
  @override
  final String toDate;
  @override
  final num itemCount;
  @override
  final ReimbursementDetailRowDtoStatusEnum status;
  @override
  final ReimbursementDetailRowDtoPaymentRouteEnum paymentRoute;
  @override
  final num originalPaise;
  @override
  final num approvedPaise;
  @override
  final num paidPaise;
  @override
  final String originalInr;
  @override
  final String approvedInr;
  @override
  final String paidInr;
  @override
  final String paidAt;
  @override
  final String paymentRef;

  factory _$ReimbursementDetailRowDto(
          [void Function(ReimbursementDetailRowDtoBuilder)? updates]) =>
      (new ReimbursementDetailRowDtoBuilder()..update(updates))._build();

  _$ReimbursementDetailRowDto._(
      {required this.claimNo,
      required this.employeeCode,
      required this.employeeName,
      required this.departmentName,
      required this.fromDate,
      required this.toDate,
      required this.itemCount,
      required this.status,
      required this.paymentRoute,
      required this.originalPaise,
      required this.approvedPaise,
      required this.paidPaise,
      required this.originalInr,
      required this.approvedInr,
      required this.paidInr,
      required this.paidAt,
      required this.paymentRef})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        claimNo, r'ReimbursementDetailRowDto', 'claimNo');
    BuiltValueNullFieldError.checkNotNull(
        employeeCode, r'ReimbursementDetailRowDto', 'employeeCode');
    BuiltValueNullFieldError.checkNotNull(
        employeeName, r'ReimbursementDetailRowDto', 'employeeName');
    BuiltValueNullFieldError.checkNotNull(
        departmentName, r'ReimbursementDetailRowDto', 'departmentName');
    BuiltValueNullFieldError.checkNotNull(
        fromDate, r'ReimbursementDetailRowDto', 'fromDate');
    BuiltValueNullFieldError.checkNotNull(
        toDate, r'ReimbursementDetailRowDto', 'toDate');
    BuiltValueNullFieldError.checkNotNull(
        itemCount, r'ReimbursementDetailRowDto', 'itemCount');
    BuiltValueNullFieldError.checkNotNull(
        status, r'ReimbursementDetailRowDto', 'status');
    BuiltValueNullFieldError.checkNotNull(
        paymentRoute, r'ReimbursementDetailRowDto', 'paymentRoute');
    BuiltValueNullFieldError.checkNotNull(
        originalPaise, r'ReimbursementDetailRowDto', 'originalPaise');
    BuiltValueNullFieldError.checkNotNull(
        approvedPaise, r'ReimbursementDetailRowDto', 'approvedPaise');
    BuiltValueNullFieldError.checkNotNull(
        paidPaise, r'ReimbursementDetailRowDto', 'paidPaise');
    BuiltValueNullFieldError.checkNotNull(
        originalInr, r'ReimbursementDetailRowDto', 'originalInr');
    BuiltValueNullFieldError.checkNotNull(
        approvedInr, r'ReimbursementDetailRowDto', 'approvedInr');
    BuiltValueNullFieldError.checkNotNull(
        paidInr, r'ReimbursementDetailRowDto', 'paidInr');
    BuiltValueNullFieldError.checkNotNull(
        paidAt, r'ReimbursementDetailRowDto', 'paidAt');
    BuiltValueNullFieldError.checkNotNull(
        paymentRef, r'ReimbursementDetailRowDto', 'paymentRef');
  }

  @override
  ReimbursementDetailRowDto rebuild(
          void Function(ReimbursementDetailRowDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  ReimbursementDetailRowDtoBuilder toBuilder() =>
      new ReimbursementDetailRowDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is ReimbursementDetailRowDto &&
        claimNo == other.claimNo &&
        employeeCode == other.employeeCode &&
        employeeName == other.employeeName &&
        departmentName == other.departmentName &&
        fromDate == other.fromDate &&
        toDate == other.toDate &&
        itemCount == other.itemCount &&
        status == other.status &&
        paymentRoute == other.paymentRoute &&
        originalPaise == other.originalPaise &&
        approvedPaise == other.approvedPaise &&
        paidPaise == other.paidPaise &&
        originalInr == other.originalInr &&
        approvedInr == other.approvedInr &&
        paidInr == other.paidInr &&
        paidAt == other.paidAt &&
        paymentRef == other.paymentRef;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, claimNo.hashCode);
    _$hash = $jc(_$hash, employeeCode.hashCode);
    _$hash = $jc(_$hash, employeeName.hashCode);
    _$hash = $jc(_$hash, departmentName.hashCode);
    _$hash = $jc(_$hash, fromDate.hashCode);
    _$hash = $jc(_$hash, toDate.hashCode);
    _$hash = $jc(_$hash, itemCount.hashCode);
    _$hash = $jc(_$hash, status.hashCode);
    _$hash = $jc(_$hash, paymentRoute.hashCode);
    _$hash = $jc(_$hash, originalPaise.hashCode);
    _$hash = $jc(_$hash, approvedPaise.hashCode);
    _$hash = $jc(_$hash, paidPaise.hashCode);
    _$hash = $jc(_$hash, originalInr.hashCode);
    _$hash = $jc(_$hash, approvedInr.hashCode);
    _$hash = $jc(_$hash, paidInr.hashCode);
    _$hash = $jc(_$hash, paidAt.hashCode);
    _$hash = $jc(_$hash, paymentRef.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'ReimbursementDetailRowDto')
          ..add('claimNo', claimNo)
          ..add('employeeCode', employeeCode)
          ..add('employeeName', employeeName)
          ..add('departmentName', departmentName)
          ..add('fromDate', fromDate)
          ..add('toDate', toDate)
          ..add('itemCount', itemCount)
          ..add('status', status)
          ..add('paymentRoute', paymentRoute)
          ..add('originalPaise', originalPaise)
          ..add('approvedPaise', approvedPaise)
          ..add('paidPaise', paidPaise)
          ..add('originalInr', originalInr)
          ..add('approvedInr', approvedInr)
          ..add('paidInr', paidInr)
          ..add('paidAt', paidAt)
          ..add('paymentRef', paymentRef))
        .toString();
  }
}

class ReimbursementDetailRowDtoBuilder
    implements
        Builder<ReimbursementDetailRowDto, ReimbursementDetailRowDtoBuilder> {
  _$ReimbursementDetailRowDto? _$v;

  String? _claimNo;
  String? get claimNo => _$this._claimNo;
  set claimNo(String? claimNo) => _$this._claimNo = claimNo;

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

  String? _fromDate;
  String? get fromDate => _$this._fromDate;
  set fromDate(String? fromDate) => _$this._fromDate = fromDate;

  String? _toDate;
  String? get toDate => _$this._toDate;
  set toDate(String? toDate) => _$this._toDate = toDate;

  num? _itemCount;
  num? get itemCount => _$this._itemCount;
  set itemCount(num? itemCount) => _$this._itemCount = itemCount;

  ReimbursementDetailRowDtoStatusEnum? _status;
  ReimbursementDetailRowDtoStatusEnum? get status => _$this._status;
  set status(ReimbursementDetailRowDtoStatusEnum? status) =>
      _$this._status = status;

  ReimbursementDetailRowDtoPaymentRouteEnum? _paymentRoute;
  ReimbursementDetailRowDtoPaymentRouteEnum? get paymentRoute =>
      _$this._paymentRoute;
  set paymentRoute(ReimbursementDetailRowDtoPaymentRouteEnum? paymentRoute) =>
      _$this._paymentRoute = paymentRoute;

  num? _originalPaise;
  num? get originalPaise => _$this._originalPaise;
  set originalPaise(num? originalPaise) =>
      _$this._originalPaise = originalPaise;

  num? _approvedPaise;
  num? get approvedPaise => _$this._approvedPaise;
  set approvedPaise(num? approvedPaise) =>
      _$this._approvedPaise = approvedPaise;

  num? _paidPaise;
  num? get paidPaise => _$this._paidPaise;
  set paidPaise(num? paidPaise) => _$this._paidPaise = paidPaise;

  String? _originalInr;
  String? get originalInr => _$this._originalInr;
  set originalInr(String? originalInr) => _$this._originalInr = originalInr;

  String? _approvedInr;
  String? get approvedInr => _$this._approvedInr;
  set approvedInr(String? approvedInr) => _$this._approvedInr = approvedInr;

  String? _paidInr;
  String? get paidInr => _$this._paidInr;
  set paidInr(String? paidInr) => _$this._paidInr = paidInr;

  String? _paidAt;
  String? get paidAt => _$this._paidAt;
  set paidAt(String? paidAt) => _$this._paidAt = paidAt;

  String? _paymentRef;
  String? get paymentRef => _$this._paymentRef;
  set paymentRef(String? paymentRef) => _$this._paymentRef = paymentRef;

  ReimbursementDetailRowDtoBuilder() {
    ReimbursementDetailRowDto._defaults(this);
  }

  ReimbursementDetailRowDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _claimNo = $v.claimNo;
      _employeeCode = $v.employeeCode;
      _employeeName = $v.employeeName;
      _departmentName = $v.departmentName;
      _fromDate = $v.fromDate;
      _toDate = $v.toDate;
      _itemCount = $v.itemCount;
      _status = $v.status;
      _paymentRoute = $v.paymentRoute;
      _originalPaise = $v.originalPaise;
      _approvedPaise = $v.approvedPaise;
      _paidPaise = $v.paidPaise;
      _originalInr = $v.originalInr;
      _approvedInr = $v.approvedInr;
      _paidInr = $v.paidInr;
      _paidAt = $v.paidAt;
      _paymentRef = $v.paymentRef;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(ReimbursementDetailRowDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$ReimbursementDetailRowDto;
  }

  @override
  void update(void Function(ReimbursementDetailRowDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  ReimbursementDetailRowDto build() => _build();

  _$ReimbursementDetailRowDto _build() {
    final _$result = _$v ??
        new _$ReimbursementDetailRowDto._(
            claimNo: BuiltValueNullFieldError.checkNotNull(
                claimNo, r'ReimbursementDetailRowDto', 'claimNo'),
            employeeCode: BuiltValueNullFieldError.checkNotNull(
                employeeCode, r'ReimbursementDetailRowDto', 'employeeCode'),
            employeeName: BuiltValueNullFieldError.checkNotNull(
                employeeName, r'ReimbursementDetailRowDto', 'employeeName'),
            departmentName: BuiltValueNullFieldError.checkNotNull(
                departmentName, r'ReimbursementDetailRowDto', 'departmentName'),
            fromDate: BuiltValueNullFieldError.checkNotNull(
                fromDate, r'ReimbursementDetailRowDto', 'fromDate'),
            toDate: BuiltValueNullFieldError.checkNotNull(
                toDate, r'ReimbursementDetailRowDto', 'toDate'),
            itemCount: BuiltValueNullFieldError.checkNotNull(
                itemCount, r'ReimbursementDetailRowDto', 'itemCount'),
            status:
                BuiltValueNullFieldError.checkNotNull(status, r'ReimbursementDetailRowDto', 'status'),
            paymentRoute: BuiltValueNullFieldError.checkNotNull(paymentRoute, r'ReimbursementDetailRowDto', 'paymentRoute'),
            originalPaise: BuiltValueNullFieldError.checkNotNull(originalPaise, r'ReimbursementDetailRowDto', 'originalPaise'),
            approvedPaise: BuiltValueNullFieldError.checkNotNull(approvedPaise, r'ReimbursementDetailRowDto', 'approvedPaise'),
            paidPaise: BuiltValueNullFieldError.checkNotNull(paidPaise, r'ReimbursementDetailRowDto', 'paidPaise'),
            originalInr: BuiltValueNullFieldError.checkNotNull(originalInr, r'ReimbursementDetailRowDto', 'originalInr'),
            approvedInr: BuiltValueNullFieldError.checkNotNull(approvedInr, r'ReimbursementDetailRowDto', 'approvedInr'),
            paidInr: BuiltValueNullFieldError.checkNotNull(paidInr, r'ReimbursementDetailRowDto', 'paidInr'),
            paidAt: BuiltValueNullFieldError.checkNotNull(paidAt, r'ReimbursementDetailRowDto', 'paidAt'),
            paymentRef: BuiltValueNullFieldError.checkNotNull(paymentRef, r'ReimbursementDetailRowDto', 'paymentRef'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
