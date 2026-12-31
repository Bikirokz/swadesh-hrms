// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'hr_dashboard_reimbursement_summary_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$HrDashboardReimbursementSummaryDto
    extends HrDashboardReimbursementSummaryDto {
  @override
  final String month;
  @override
  final num submittedCount;
  @override
  final num totalOriginalPaise;
  @override
  final num approvedCount;
  @override
  final num totalApprovedPaise;
  @override
  final num paidAmountPaise;
  @override
  final num approvedUnpaidPaise;
  @override
  final num awaitingApprovalPaise;
  @override
  final num manualPaidPaise;
  @override
  final num payrollPaidPaise;
  @override
  final num payrollAttachedUnpaidPaise;

  factory _$HrDashboardReimbursementSummaryDto(
          [void Function(HrDashboardReimbursementSummaryDtoBuilder)?
              updates]) =>
      (new HrDashboardReimbursementSummaryDtoBuilder()..update(updates))
          ._build();

  _$HrDashboardReimbursementSummaryDto._(
      {required this.month,
      required this.submittedCount,
      required this.totalOriginalPaise,
      required this.approvedCount,
      required this.totalApprovedPaise,
      required this.paidAmountPaise,
      required this.approvedUnpaidPaise,
      required this.awaitingApprovalPaise,
      required this.manualPaidPaise,
      required this.payrollPaidPaise,
      required this.payrollAttachedUnpaidPaise})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        month, r'HrDashboardReimbursementSummaryDto', 'month');
    BuiltValueNullFieldError.checkNotNull(submittedCount,
        r'HrDashboardReimbursementSummaryDto', 'submittedCount');
    BuiltValueNullFieldError.checkNotNull(totalOriginalPaise,
        r'HrDashboardReimbursementSummaryDto', 'totalOriginalPaise');
    BuiltValueNullFieldError.checkNotNull(
        approvedCount, r'HrDashboardReimbursementSummaryDto', 'approvedCount');
    BuiltValueNullFieldError.checkNotNull(totalApprovedPaise,
        r'HrDashboardReimbursementSummaryDto', 'totalApprovedPaise');
    BuiltValueNullFieldError.checkNotNull(paidAmountPaise,
        r'HrDashboardReimbursementSummaryDto', 'paidAmountPaise');
    BuiltValueNullFieldError.checkNotNull(approvedUnpaidPaise,
        r'HrDashboardReimbursementSummaryDto', 'approvedUnpaidPaise');
    BuiltValueNullFieldError.checkNotNull(awaitingApprovalPaise,
        r'HrDashboardReimbursementSummaryDto', 'awaitingApprovalPaise');
    BuiltValueNullFieldError.checkNotNull(manualPaidPaise,
        r'HrDashboardReimbursementSummaryDto', 'manualPaidPaise');
    BuiltValueNullFieldError.checkNotNull(payrollPaidPaise,
        r'HrDashboardReimbursementSummaryDto', 'payrollPaidPaise');
    BuiltValueNullFieldError.checkNotNull(payrollAttachedUnpaidPaise,
        r'HrDashboardReimbursementSummaryDto', 'payrollAttachedUnpaidPaise');
  }

  @override
  HrDashboardReimbursementSummaryDto rebuild(
          void Function(HrDashboardReimbursementSummaryDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  HrDashboardReimbursementSummaryDtoBuilder toBuilder() =>
      new HrDashboardReimbursementSummaryDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is HrDashboardReimbursementSummaryDto &&
        month == other.month &&
        submittedCount == other.submittedCount &&
        totalOriginalPaise == other.totalOriginalPaise &&
        approvedCount == other.approvedCount &&
        totalApprovedPaise == other.totalApprovedPaise &&
        paidAmountPaise == other.paidAmountPaise &&
        approvedUnpaidPaise == other.approvedUnpaidPaise &&
        awaitingApprovalPaise == other.awaitingApprovalPaise &&
        manualPaidPaise == other.manualPaidPaise &&
        payrollPaidPaise == other.payrollPaidPaise &&
        payrollAttachedUnpaidPaise == other.payrollAttachedUnpaidPaise;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, month.hashCode);
    _$hash = $jc(_$hash, submittedCount.hashCode);
    _$hash = $jc(_$hash, totalOriginalPaise.hashCode);
    _$hash = $jc(_$hash, approvedCount.hashCode);
    _$hash = $jc(_$hash, totalApprovedPaise.hashCode);
    _$hash = $jc(_$hash, paidAmountPaise.hashCode);
    _$hash = $jc(_$hash, approvedUnpaidPaise.hashCode);
    _$hash = $jc(_$hash, awaitingApprovalPaise.hashCode);
    _$hash = $jc(_$hash, manualPaidPaise.hashCode);
    _$hash = $jc(_$hash, payrollPaidPaise.hashCode);
    _$hash = $jc(_$hash, payrollAttachedUnpaidPaise.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'HrDashboardReimbursementSummaryDto')
          ..add('month', month)
          ..add('submittedCount', submittedCount)
          ..add('totalOriginalPaise', totalOriginalPaise)
          ..add('approvedCount', approvedCount)
          ..add('totalApprovedPaise', totalApprovedPaise)
          ..add('paidAmountPaise', paidAmountPaise)
          ..add('approvedUnpaidPaise', approvedUnpaidPaise)
          ..add('awaitingApprovalPaise', awaitingApprovalPaise)
          ..add('manualPaidPaise', manualPaidPaise)
          ..add('payrollPaidPaise', payrollPaidPaise)
          ..add('payrollAttachedUnpaidPaise', payrollAttachedUnpaidPaise))
        .toString();
  }
}

class HrDashboardReimbursementSummaryDtoBuilder
    implements
        Builder<HrDashboardReimbursementSummaryDto,
            HrDashboardReimbursementSummaryDtoBuilder> {
  _$HrDashboardReimbursementSummaryDto? _$v;

  String? _month;
  String? get month => _$this._month;
  set month(String? month) => _$this._month = month;

  num? _submittedCount;
  num? get submittedCount => _$this._submittedCount;
  set submittedCount(num? submittedCount) =>
      _$this._submittedCount = submittedCount;

  num? _totalOriginalPaise;
  num? get totalOriginalPaise => _$this._totalOriginalPaise;
  set totalOriginalPaise(num? totalOriginalPaise) =>
      _$this._totalOriginalPaise = totalOriginalPaise;

  num? _approvedCount;
  num? get approvedCount => _$this._approvedCount;
  set approvedCount(num? approvedCount) =>
      _$this._approvedCount = approvedCount;

  num? _totalApprovedPaise;
  num? get totalApprovedPaise => _$this._totalApprovedPaise;
  set totalApprovedPaise(num? totalApprovedPaise) =>
      _$this._totalApprovedPaise = totalApprovedPaise;

  num? _paidAmountPaise;
  num? get paidAmountPaise => _$this._paidAmountPaise;
  set paidAmountPaise(num? paidAmountPaise) =>
      _$this._paidAmountPaise = paidAmountPaise;

  num? _approvedUnpaidPaise;
  num? get approvedUnpaidPaise => _$this._approvedUnpaidPaise;
  set approvedUnpaidPaise(num? approvedUnpaidPaise) =>
      _$this._approvedUnpaidPaise = approvedUnpaidPaise;

  num? _awaitingApprovalPaise;
  num? get awaitingApprovalPaise => _$this._awaitingApprovalPaise;
  set awaitingApprovalPaise(num? awaitingApprovalPaise) =>
      _$this._awaitingApprovalPaise = awaitingApprovalPaise;

  num? _manualPaidPaise;
  num? get manualPaidPaise => _$this._manualPaidPaise;
  set manualPaidPaise(num? manualPaidPaise) =>
      _$this._manualPaidPaise = manualPaidPaise;

  num? _payrollPaidPaise;
  num? get payrollPaidPaise => _$this._payrollPaidPaise;
  set payrollPaidPaise(num? payrollPaidPaise) =>
      _$this._payrollPaidPaise = payrollPaidPaise;

  num? _payrollAttachedUnpaidPaise;
  num? get payrollAttachedUnpaidPaise => _$this._payrollAttachedUnpaidPaise;
  set payrollAttachedUnpaidPaise(num? payrollAttachedUnpaidPaise) =>
      _$this._payrollAttachedUnpaidPaise = payrollAttachedUnpaidPaise;

  HrDashboardReimbursementSummaryDtoBuilder() {
    HrDashboardReimbursementSummaryDto._defaults(this);
  }

  HrDashboardReimbursementSummaryDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _month = $v.month;
      _submittedCount = $v.submittedCount;
      _totalOriginalPaise = $v.totalOriginalPaise;
      _approvedCount = $v.approvedCount;
      _totalApprovedPaise = $v.totalApprovedPaise;
      _paidAmountPaise = $v.paidAmountPaise;
      _approvedUnpaidPaise = $v.approvedUnpaidPaise;
      _awaitingApprovalPaise = $v.awaitingApprovalPaise;
      _manualPaidPaise = $v.manualPaidPaise;
      _payrollPaidPaise = $v.payrollPaidPaise;
      _payrollAttachedUnpaidPaise = $v.payrollAttachedUnpaidPaise;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(HrDashboardReimbursementSummaryDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$HrDashboardReimbursementSummaryDto;
  }

  @override
  void update(
      void Function(HrDashboardReimbursementSummaryDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  HrDashboardReimbursementSummaryDto build() => _build();

  _$HrDashboardReimbursementSummaryDto _build() {
    final _$result = _$v ??
        new _$HrDashboardReimbursementSummaryDto._(
            month: BuiltValueNullFieldError.checkNotNull(
                month, r'HrDashboardReimbursementSummaryDto', 'month'),
            submittedCount: BuiltValueNullFieldError.checkNotNull(
                submittedCount, r'HrDashboardReimbursementSummaryDto', 'submittedCount'),
            totalOriginalPaise: BuiltValueNullFieldError.checkNotNull(
                totalOriginalPaise, r'HrDashboardReimbursementSummaryDto', 'totalOriginalPaise'),
            approvedCount: BuiltValueNullFieldError.checkNotNull(
                approvedCount, r'HrDashboardReimbursementSummaryDto', 'approvedCount'),
            totalApprovedPaise: BuiltValueNullFieldError.checkNotNull(
                totalApprovedPaise, r'HrDashboardReimbursementSummaryDto', 'totalApprovedPaise'),
            paidAmountPaise: BuiltValueNullFieldError.checkNotNull(
                paidAmountPaise, r'HrDashboardReimbursementSummaryDto', 'paidAmountPaise'),
            approvedUnpaidPaise: BuiltValueNullFieldError.checkNotNull(
                approvedUnpaidPaise, r'HrDashboardReimbursementSummaryDto', 'approvedUnpaidPaise'),
            awaitingApprovalPaise: BuiltValueNullFieldError.checkNotNull(awaitingApprovalPaise, r'HrDashboardReimbursementSummaryDto', 'awaitingApprovalPaise'),
            manualPaidPaise: BuiltValueNullFieldError.checkNotNull(manualPaidPaise, r'HrDashboardReimbursementSummaryDto', 'manualPaidPaise'),
            payrollPaidPaise: BuiltValueNullFieldError.checkNotNull(payrollPaidPaise, r'HrDashboardReimbursementSummaryDto', 'payrollPaidPaise'),
            payrollAttachedUnpaidPaise: BuiltValueNullFieldError.checkNotNull(payrollAttachedUnpaidPaise, r'HrDashboardReimbursementSummaryDto', 'payrollAttachedUnpaidPaise'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
