// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'audit_log_list_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$AuditLogListResponseDto extends AuditLogListResponseDto {
  @override
  final BuiltList<JsonObject> items;
  @override
  final num total;
  @override
  final num page;
  @override
  final num pageSize;

  factory _$AuditLogListResponseDto(
          [void Function(AuditLogListResponseDtoBuilder)? updates]) =>
      (new AuditLogListResponseDtoBuilder()..update(updates))._build();

  _$AuditLogListResponseDto._(
      {required this.items,
      required this.total,
      required this.page,
      required this.pageSize})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        items, r'AuditLogListResponseDto', 'items');
    BuiltValueNullFieldError.checkNotNull(
        total, r'AuditLogListResponseDto', 'total');
    BuiltValueNullFieldError.checkNotNull(
        page, r'AuditLogListResponseDto', 'page');
    BuiltValueNullFieldError.checkNotNull(
        pageSize, r'AuditLogListResponseDto', 'pageSize');
  }

  @override
  AuditLogListResponseDto rebuild(
          void Function(AuditLogListResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AuditLogListResponseDtoBuilder toBuilder() =>
      new AuditLogListResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AuditLogListResponseDto &&
        items == other.items &&
        total == other.total &&
        page == other.page &&
        pageSize == other.pageSize;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, items.hashCode);
    _$hash = $jc(_$hash, total.hashCode);
    _$hash = $jc(_$hash, page.hashCode);
    _$hash = $jc(_$hash, pageSize.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'AuditLogListResponseDto')
          ..add('items', items)
          ..add('total', total)
          ..add('page', page)
          ..add('pageSize', pageSize))
        .toString();
  }
}

class AuditLogListResponseDtoBuilder
    implements
        Builder<AuditLogListResponseDto, AuditLogListResponseDtoBuilder> {
  _$AuditLogListResponseDto? _$v;

  ListBuilder<JsonObject>? _items;
  ListBuilder<JsonObject> get items =>
      _$this._items ??= new ListBuilder<JsonObject>();
  set items(ListBuilder<JsonObject>? items) => _$this._items = items;

  num? _total;
  num? get total => _$this._total;
  set total(num? total) => _$this._total = total;

  num? _page;
  num? get page => _$this._page;
  set page(num? page) => _$this._page = page;

  num? _pageSize;
  num? get pageSize => _$this._pageSize;
  set pageSize(num? pageSize) => _$this._pageSize = pageSize;

  AuditLogListResponseDtoBuilder() {
    AuditLogListResponseDto._defaults(this);
  }

  AuditLogListResponseDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _items = $v.items.toBuilder();
      _total = $v.total;
      _page = $v.page;
      _pageSize = $v.pageSize;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AuditLogListResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$AuditLogListResponseDto;
  }

  @override
  void update(void Function(AuditLogListResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  AuditLogListResponseDto build() => _build();

  _$AuditLogListResponseDto _build() {
    _$AuditLogListResponseDto _$result;
    try {
      _$result = _$v ??
          new _$AuditLogListResponseDto._(
              items: items.build(),
              total: BuiltValueNullFieldError.checkNotNull(
                  total, r'AuditLogListResponseDto', 'total'),
              page: BuiltValueNullFieldError.checkNotNull(
                  page, r'AuditLogListResponseDto', 'page'),
              pageSize: BuiltValueNullFieldError.checkNotNull(
                  pageSize, r'AuditLogListResponseDto', 'pageSize'));
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'items';
        items.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'AuditLogListResponseDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
