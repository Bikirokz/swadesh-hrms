// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_approved_amount_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$UpdateApprovedAmountDto extends UpdateApprovedAmountDto {
  @override
  final num approvedAmount;
  @override
  final String? approvalRemark;

  factory _$UpdateApprovedAmountDto(
          [void Function(UpdateApprovedAmountDtoBuilder)? updates]) =>
      (new UpdateApprovedAmountDtoBuilder()..update(updates))._build();

  _$UpdateApprovedAmountDto._(
      {required this.approvedAmount, this.approvalRemark})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        approvedAmount, r'UpdateApprovedAmountDto', 'approvedAmount');
  }

  @override
  UpdateApprovedAmountDto rebuild(
          void Function(UpdateApprovedAmountDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  UpdateApprovedAmountDtoBuilder toBuilder() =>
      new UpdateApprovedAmountDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is UpdateApprovedAmountDto &&
        approvedAmount == other.approvedAmount &&
        approvalRemark == other.approvalRemark;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, approvedAmount.hashCode);
    _$hash = $jc(_$hash, approvalRemark.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'UpdateApprovedAmountDto')
          ..add('approvedAmount', approvedAmount)
          ..add('approvalRemark', approvalRemark))
        .toString();
  }
}

class UpdateApprovedAmountDtoBuilder
    implements
        Builder<UpdateApprovedAmountDto, UpdateApprovedAmountDtoBuilder> {
  _$UpdateApprovedAmountDto? _$v;

  num? _approvedAmount;
  num? get approvedAmount => _$this._approvedAmount;
  set approvedAmount(num? approvedAmount) =>
      _$this._approvedAmount = approvedAmount;

  String? _approvalRemark;
  String? get approvalRemark => _$this._approvalRemark;
  set approvalRemark(String? approvalRemark) =>
      _$this._approvalRemark = approvalRemark;

  UpdateApprovedAmountDtoBuilder() {
    UpdateApprovedAmountDto._defaults(this);
  }

  UpdateApprovedAmountDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _approvedAmount = $v.approvedAmount;
      _approvalRemark = $v.approvalRemark;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(UpdateApprovedAmountDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$UpdateApprovedAmountDto;
  }

  @override
  void update(void Function(UpdateApprovedAmountDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  UpdateApprovedAmountDto build() => _build();

  _$UpdateApprovedAmountDto _build() {
    final _$result = _$v ??
        new _$UpdateApprovedAmountDto._(
            approvedAmount: BuiltValueNullFieldError.checkNotNull(
                approvedAmount, r'UpdateApprovedAmountDto', 'approvedAmount'),
            approvalRemark: approvalRemark);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
