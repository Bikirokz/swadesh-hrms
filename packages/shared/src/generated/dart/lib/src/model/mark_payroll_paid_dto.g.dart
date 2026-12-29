// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'mark_payroll_paid_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$MarkPayrollPaidDto extends MarkPayrollPaidDto {
  @override
  final BuiltList<String>? itemIds;
  @override
  final String? utr;
  @override
  final String? paidAt;

  factory _$MarkPayrollPaidDto(
          [void Function(MarkPayrollPaidDtoBuilder)? updates]) =>
      (new MarkPayrollPaidDtoBuilder()..update(updates))._build();

  _$MarkPayrollPaidDto._({this.itemIds, this.utr, this.paidAt}) : super._();

  @override
  MarkPayrollPaidDto rebuild(
          void Function(MarkPayrollPaidDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  MarkPayrollPaidDtoBuilder toBuilder() =>
      new MarkPayrollPaidDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is MarkPayrollPaidDto &&
        itemIds == other.itemIds &&
        utr == other.utr &&
        paidAt == other.paidAt;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, itemIds.hashCode);
    _$hash = $jc(_$hash, utr.hashCode);
    _$hash = $jc(_$hash, paidAt.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'MarkPayrollPaidDto')
          ..add('itemIds', itemIds)
          ..add('utr', utr)
          ..add('paidAt', paidAt))
        .toString();
  }
}

class MarkPayrollPaidDtoBuilder
    implements Builder<MarkPayrollPaidDto, MarkPayrollPaidDtoBuilder> {
  _$MarkPayrollPaidDto? _$v;

  ListBuilder<String>? _itemIds;
  ListBuilder<String> get itemIds =>
      _$this._itemIds ??= new ListBuilder<String>();
  set itemIds(ListBuilder<String>? itemIds) => _$this._itemIds = itemIds;

  String? _utr;
  String? get utr => _$this._utr;
  set utr(String? utr) => _$this._utr = utr;

  String? _paidAt;
  String? get paidAt => _$this._paidAt;
  set paidAt(String? paidAt) => _$this._paidAt = paidAt;

  MarkPayrollPaidDtoBuilder() {
    MarkPayrollPaidDto._defaults(this);
  }

  MarkPayrollPaidDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _itemIds = $v.itemIds?.toBuilder();
      _utr = $v.utr;
      _paidAt = $v.paidAt;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(MarkPayrollPaidDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$MarkPayrollPaidDto;
  }

  @override
  void update(void Function(MarkPayrollPaidDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  MarkPayrollPaidDto build() => _build();

  _$MarkPayrollPaidDto _build() {
    _$MarkPayrollPaidDto _$result;
    try {
      _$result = _$v ??
          new _$MarkPayrollPaidDto._(
              itemIds: _itemIds?.build(), utr: utr, paidAt: paidAt);
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'itemIds';
        _itemIds?.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'MarkPayrollPaidDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
