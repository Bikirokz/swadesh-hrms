// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'hr_dashboard_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$HrDashboardResponseDto extends HrDashboardResponseDto {
  @override
  final HrDashboardFiltersDto filters;
  @override
  final String asOf;
  @override
  final DateTime computedAt;
  @override
  final String currency;
  @override
  final HrDashboardTilesDto tiles;

  factory _$HrDashboardResponseDto(
          [void Function(HrDashboardResponseDtoBuilder)? updates]) =>
      (new HrDashboardResponseDtoBuilder()..update(updates))._build();

  _$HrDashboardResponseDto._(
      {required this.filters,
      required this.asOf,
      required this.computedAt,
      required this.currency,
      required this.tiles})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        filters, r'HrDashboardResponseDto', 'filters');
    BuiltValueNullFieldError.checkNotNull(
        asOf, r'HrDashboardResponseDto', 'asOf');
    BuiltValueNullFieldError.checkNotNull(
        computedAt, r'HrDashboardResponseDto', 'computedAt');
    BuiltValueNullFieldError.checkNotNull(
        currency, r'HrDashboardResponseDto', 'currency');
    BuiltValueNullFieldError.checkNotNull(
        tiles, r'HrDashboardResponseDto', 'tiles');
  }

  @override
  HrDashboardResponseDto rebuild(
          void Function(HrDashboardResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  HrDashboardResponseDtoBuilder toBuilder() =>
      new HrDashboardResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is HrDashboardResponseDto &&
        filters == other.filters &&
        asOf == other.asOf &&
        computedAt == other.computedAt &&
        currency == other.currency &&
        tiles == other.tiles;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, filters.hashCode);
    _$hash = $jc(_$hash, asOf.hashCode);
    _$hash = $jc(_$hash, computedAt.hashCode);
    _$hash = $jc(_$hash, currency.hashCode);
    _$hash = $jc(_$hash, tiles.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'HrDashboardResponseDto')
          ..add('filters', filters)
          ..add('asOf', asOf)
          ..add('computedAt', computedAt)
          ..add('currency', currency)
          ..add('tiles', tiles))
        .toString();
  }
}

class HrDashboardResponseDtoBuilder
    implements Builder<HrDashboardResponseDto, HrDashboardResponseDtoBuilder> {
  _$HrDashboardResponseDto? _$v;

  HrDashboardFiltersDtoBuilder? _filters;
  HrDashboardFiltersDtoBuilder get filters =>
      _$this._filters ??= new HrDashboardFiltersDtoBuilder();
  set filters(HrDashboardFiltersDtoBuilder? filters) =>
      _$this._filters = filters;

  String? _asOf;
  String? get asOf => _$this._asOf;
  set asOf(String? asOf) => _$this._asOf = asOf;

  DateTime? _computedAt;
  DateTime? get computedAt => _$this._computedAt;
  set computedAt(DateTime? computedAt) => _$this._computedAt = computedAt;

  String? _currency;
  String? get currency => _$this._currency;
  set currency(String? currency) => _$this._currency = currency;

  HrDashboardTilesDtoBuilder? _tiles;
  HrDashboardTilesDtoBuilder get tiles =>
      _$this._tiles ??= new HrDashboardTilesDtoBuilder();
  set tiles(HrDashboardTilesDtoBuilder? tiles) => _$this._tiles = tiles;

  HrDashboardResponseDtoBuilder() {
    HrDashboardResponseDto._defaults(this);
  }

  HrDashboardResponseDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _filters = $v.filters.toBuilder();
      _asOf = $v.asOf;
      _computedAt = $v.computedAt;
      _currency = $v.currency;
      _tiles = $v.tiles.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(HrDashboardResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$HrDashboardResponseDto;
  }

  @override
  void update(void Function(HrDashboardResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  HrDashboardResponseDto build() => _build();

  _$HrDashboardResponseDto _build() {
    _$HrDashboardResponseDto _$result;
    try {
      _$result = _$v ??
          new _$HrDashboardResponseDto._(
              filters: filters.build(),
              asOf: BuiltValueNullFieldError.checkNotNull(
                  asOf, r'HrDashboardResponseDto', 'asOf'),
              computedAt: BuiltValueNullFieldError.checkNotNull(
                  computedAt, r'HrDashboardResponseDto', 'computedAt'),
              currency: BuiltValueNullFieldError.checkNotNull(
                  currency, r'HrDashboardResponseDto', 'currency'),
              tiles: tiles.build());
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'filters';
        filters.build();

        _$failedField = 'tiles';
        tiles.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'HrDashboardResponseDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
