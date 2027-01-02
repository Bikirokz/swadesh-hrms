// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'reimbursement_detail_report_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$ReimbursementDetailReportResponseDto
    extends ReimbursementDetailReportResponseDto {
  @override
  final String from;
  @override
  final String to;
  @override
  final String currency;
  @override
  final BuiltList<ReimbursementDetailRowDto> items;

  factory _$ReimbursementDetailReportResponseDto(
          [void Function(ReimbursementDetailReportResponseDtoBuilder)?
              updates]) =>
      (new ReimbursementDetailReportResponseDtoBuilder()..update(updates))
          ._build();

  _$ReimbursementDetailReportResponseDto._(
      {required this.from,
      required this.to,
      required this.currency,
      required this.items})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        from, r'ReimbursementDetailReportResponseDto', 'from');
    BuiltValueNullFieldError.checkNotNull(
        to, r'ReimbursementDetailReportResponseDto', 'to');
    BuiltValueNullFieldError.checkNotNull(
        currency, r'ReimbursementDetailReportResponseDto', 'currency');
    BuiltValueNullFieldError.checkNotNull(
        items, r'ReimbursementDetailReportResponseDto', 'items');
  }

  @override
  ReimbursementDetailReportResponseDto rebuild(
          void Function(ReimbursementDetailReportResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  ReimbursementDetailReportResponseDtoBuilder toBuilder() =>
      new ReimbursementDetailReportResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is ReimbursementDetailReportResponseDto &&
        from == other.from &&
        to == other.to &&
        currency == other.currency &&
        items == other.items;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, from.hashCode);
    _$hash = $jc(_$hash, to.hashCode);
    _$hash = $jc(_$hash, currency.hashCode);
    _$hash = $jc(_$hash, items.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'ReimbursementDetailReportResponseDto')
          ..add('from', from)
          ..add('to', to)
          ..add('currency', currency)
          ..add('items', items))
        .toString();
  }
}

class ReimbursementDetailReportResponseDtoBuilder
    implements
        Builder<ReimbursementDetailReportResponseDto,
            ReimbursementDetailReportResponseDtoBuilder> {
  _$ReimbursementDetailReportResponseDto? _$v;

  String? _from;
  String? get from => _$this._from;
  set from(String? from) => _$this._from = from;

  String? _to;
  String? get to => _$this._to;
  set to(String? to) => _$this._to = to;

  String? _currency;
  String? get currency => _$this._currency;
  set currency(String? currency) => _$this._currency = currency;

  ListBuilder<ReimbursementDetailRowDto>? _items;
  ListBuilder<ReimbursementDetailRowDto> get items =>
      _$this._items ??= new ListBuilder<ReimbursementDetailRowDto>();
  set items(ListBuilder<ReimbursementDetailRowDto>? items) =>
      _$this._items = items;

  ReimbursementDetailReportResponseDtoBuilder() {
    ReimbursementDetailReportResponseDto._defaults(this);
  }

  ReimbursementDetailReportResponseDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _from = $v.from;
      _to = $v.to;
      _currency = $v.currency;
      _items = $v.items.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(ReimbursementDetailReportResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$ReimbursementDetailReportResponseDto;
  }

  @override
  void update(
      void Function(ReimbursementDetailReportResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  ReimbursementDetailReportResponseDto build() => _build();

  _$ReimbursementDetailReportResponseDto _build() {
    _$ReimbursementDetailReportResponseDto _$result;
    try {
      _$result = _$v ??
          new _$ReimbursementDetailReportResponseDto._(
              from: BuiltValueNullFieldError.checkNotNull(
                  from, r'ReimbursementDetailReportResponseDto', 'from'),
              to: BuiltValueNullFieldError.checkNotNull(
                  to, r'ReimbursementDetailReportResponseDto', 'to'),
              currency: BuiltValueNullFieldError.checkNotNull(currency,
                  r'ReimbursementDetailReportResponseDto', 'currency'),
              items: items.build());
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'items';
        items.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'ReimbursementDetailReportResponseDto',
            _$failedField,
            e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
