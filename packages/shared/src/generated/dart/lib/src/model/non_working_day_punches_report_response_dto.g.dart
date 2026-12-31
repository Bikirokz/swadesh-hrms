// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'non_working_day_punches_report_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$NonWorkingDayPunchesReportResponseDto
    extends NonWorkingDayPunchesReportResponseDto {
  @override
  final String from;
  @override
  final String to;
  @override
  final BuiltList<NonWorkingDayPunchRowDto> items;

  factory _$NonWorkingDayPunchesReportResponseDto(
          [void Function(NonWorkingDayPunchesReportResponseDtoBuilder)?
              updates]) =>
      (new NonWorkingDayPunchesReportResponseDtoBuilder()..update(updates))
          ._build();

  _$NonWorkingDayPunchesReportResponseDto._(
      {required this.from, required this.to, required this.items})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        from, r'NonWorkingDayPunchesReportResponseDto', 'from');
    BuiltValueNullFieldError.checkNotNull(
        to, r'NonWorkingDayPunchesReportResponseDto', 'to');
    BuiltValueNullFieldError.checkNotNull(
        items, r'NonWorkingDayPunchesReportResponseDto', 'items');
  }

  @override
  NonWorkingDayPunchesReportResponseDto rebuild(
          void Function(NonWorkingDayPunchesReportResponseDtoBuilder)
              updates) =>
      (toBuilder()..update(updates)).build();

  @override
  NonWorkingDayPunchesReportResponseDtoBuilder toBuilder() =>
      new NonWorkingDayPunchesReportResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is NonWorkingDayPunchesReportResponseDto &&
        from == other.from &&
        to == other.to &&
        items == other.items;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, from.hashCode);
    _$hash = $jc(_$hash, to.hashCode);
    _$hash = $jc(_$hash, items.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(
            r'NonWorkingDayPunchesReportResponseDto')
          ..add('from', from)
          ..add('to', to)
          ..add('items', items))
        .toString();
  }
}

class NonWorkingDayPunchesReportResponseDtoBuilder
    implements
        Builder<NonWorkingDayPunchesReportResponseDto,
            NonWorkingDayPunchesReportResponseDtoBuilder> {
  _$NonWorkingDayPunchesReportResponseDto? _$v;

  String? _from;
  String? get from => _$this._from;
  set from(String? from) => _$this._from = from;

  String? _to;
  String? get to => _$this._to;
  set to(String? to) => _$this._to = to;

  ListBuilder<NonWorkingDayPunchRowDto>? _items;
  ListBuilder<NonWorkingDayPunchRowDto> get items =>
      _$this._items ??= new ListBuilder<NonWorkingDayPunchRowDto>();
  set items(ListBuilder<NonWorkingDayPunchRowDto>? items) =>
      _$this._items = items;

  NonWorkingDayPunchesReportResponseDtoBuilder() {
    NonWorkingDayPunchesReportResponseDto._defaults(this);
  }

  NonWorkingDayPunchesReportResponseDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _from = $v.from;
      _to = $v.to;
      _items = $v.items.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(NonWorkingDayPunchesReportResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$NonWorkingDayPunchesReportResponseDto;
  }

  @override
  void update(
      void Function(NonWorkingDayPunchesReportResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  NonWorkingDayPunchesReportResponseDto build() => _build();

  _$NonWorkingDayPunchesReportResponseDto _build() {
    _$NonWorkingDayPunchesReportResponseDto _$result;
    try {
      _$result = _$v ??
          new _$NonWorkingDayPunchesReportResponseDto._(
              from: BuiltValueNullFieldError.checkNotNull(
                  from, r'NonWorkingDayPunchesReportResponseDto', 'from'),
              to: BuiltValueNullFieldError.checkNotNull(
                  to, r'NonWorkingDayPunchesReportResponseDto', 'to'),
              items: items.build());
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'items';
        items.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'NonWorkingDayPunchesReportResponseDto',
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
