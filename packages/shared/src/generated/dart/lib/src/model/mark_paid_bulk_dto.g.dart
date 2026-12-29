// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'mark_paid_bulk_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$MarkPaidBulkDto extends MarkPaidBulkDto {
  @override
  final BuiltList<String> claimIds;
  @override
  final String paymentRef;
  @override
  final String? paidAt;

  factory _$MarkPaidBulkDto([void Function(MarkPaidBulkDtoBuilder)? updates]) =>
      (new MarkPaidBulkDtoBuilder()..update(updates))._build();

  _$MarkPaidBulkDto._(
      {required this.claimIds, required this.paymentRef, this.paidAt})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        claimIds, r'MarkPaidBulkDto', 'claimIds');
    BuiltValueNullFieldError.checkNotNull(
        paymentRef, r'MarkPaidBulkDto', 'paymentRef');
  }

  @override
  MarkPaidBulkDto rebuild(void Function(MarkPaidBulkDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  MarkPaidBulkDtoBuilder toBuilder() =>
      new MarkPaidBulkDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is MarkPaidBulkDto &&
        claimIds == other.claimIds &&
        paymentRef == other.paymentRef &&
        paidAt == other.paidAt;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, claimIds.hashCode);
    _$hash = $jc(_$hash, paymentRef.hashCode);
    _$hash = $jc(_$hash, paidAt.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'MarkPaidBulkDto')
          ..add('claimIds', claimIds)
          ..add('paymentRef', paymentRef)
          ..add('paidAt', paidAt))
        .toString();
  }
}

class MarkPaidBulkDtoBuilder
    implements Builder<MarkPaidBulkDto, MarkPaidBulkDtoBuilder> {
  _$MarkPaidBulkDto? _$v;

  ListBuilder<String>? _claimIds;
  ListBuilder<String> get claimIds =>
      _$this._claimIds ??= new ListBuilder<String>();
  set claimIds(ListBuilder<String>? claimIds) => _$this._claimIds = claimIds;

  String? _paymentRef;
  String? get paymentRef => _$this._paymentRef;
  set paymentRef(String? paymentRef) => _$this._paymentRef = paymentRef;

  String? _paidAt;
  String? get paidAt => _$this._paidAt;
  set paidAt(String? paidAt) => _$this._paidAt = paidAt;

  MarkPaidBulkDtoBuilder() {
    MarkPaidBulkDto._defaults(this);
  }

  MarkPaidBulkDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _claimIds = $v.claimIds.toBuilder();
      _paymentRef = $v.paymentRef;
      _paidAt = $v.paidAt;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(MarkPaidBulkDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$MarkPaidBulkDto;
  }

  @override
  void update(void Function(MarkPaidBulkDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  MarkPaidBulkDto build() => _build();

  _$MarkPaidBulkDto _build() {
    _$MarkPaidBulkDto _$result;
    try {
      _$result = _$v ??
          new _$MarkPaidBulkDto._(
              claimIds: claimIds.build(),
              paymentRef: BuiltValueNullFieldError.checkNotNull(
                  paymentRef, r'MarkPaidBulkDto', 'paymentRef'),
              paidAt: paidAt);
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'claimIds';
        claimIds.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'MarkPaidBulkDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
