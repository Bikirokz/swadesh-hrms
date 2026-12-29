// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'mark_paid_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$MarkPaidDto extends MarkPaidDto {
  @override
  final String paymentRef;
  @override
  final String? paidAt;

  factory _$MarkPaidDto([void Function(MarkPaidDtoBuilder)? updates]) =>
      (new MarkPaidDtoBuilder()..update(updates))._build();

  _$MarkPaidDto._({required this.paymentRef, this.paidAt}) : super._() {
    BuiltValueNullFieldError.checkNotNull(
        paymentRef, r'MarkPaidDto', 'paymentRef');
  }

  @override
  MarkPaidDto rebuild(void Function(MarkPaidDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  MarkPaidDtoBuilder toBuilder() => new MarkPaidDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is MarkPaidDto &&
        paymentRef == other.paymentRef &&
        paidAt == other.paidAt;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, paymentRef.hashCode);
    _$hash = $jc(_$hash, paidAt.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'MarkPaidDto')
          ..add('paymentRef', paymentRef)
          ..add('paidAt', paidAt))
        .toString();
  }
}

class MarkPaidDtoBuilder implements Builder<MarkPaidDto, MarkPaidDtoBuilder> {
  _$MarkPaidDto? _$v;

  String? _paymentRef;
  String? get paymentRef => _$this._paymentRef;
  set paymentRef(String? paymentRef) => _$this._paymentRef = paymentRef;

  String? _paidAt;
  String? get paidAt => _$this._paidAt;
  set paidAt(String? paidAt) => _$this._paidAt = paidAt;

  MarkPaidDtoBuilder() {
    MarkPaidDto._defaults(this);
  }

  MarkPaidDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _paymentRef = $v.paymentRef;
      _paidAt = $v.paidAt;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(MarkPaidDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$MarkPaidDto;
  }

  @override
  void update(void Function(MarkPaidDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  MarkPaidDto build() => _build();

  _$MarkPaidDto _build() {
    final _$result = _$v ??
        new _$MarkPaidDto._(
            paymentRef: BuiltValueNullFieldError.checkNotNull(
                paymentRef, r'MarkPaidDto', 'paymentRef'),
            paidAt: paidAt);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
