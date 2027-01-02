// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'leave_detail_report_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$LeaveDetailReportResponseDto extends LeaveDetailReportResponseDto {
  @override
  final String from;
  @override
  final String to;
  @override
  final BuiltList<LeaveDetailRowDto> items;

  factory _$LeaveDetailReportResponseDto(
          [void Function(LeaveDetailReportResponseDtoBuilder)? updates]) =>
      (new LeaveDetailReportResponseDtoBuilder()..update(updates))._build();

  _$LeaveDetailReportResponseDto._(
      {required this.from, required this.to, required this.items})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        from, r'LeaveDetailReportResponseDto', 'from');
    BuiltValueNullFieldError.checkNotNull(
        to, r'LeaveDetailReportResponseDto', 'to');
    BuiltValueNullFieldError.checkNotNull(
        items, r'LeaveDetailReportResponseDto', 'items');
  }

  @override
  LeaveDetailReportResponseDto rebuild(
          void Function(LeaveDetailReportResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  LeaveDetailReportResponseDtoBuilder toBuilder() =>
      new LeaveDetailReportResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is LeaveDetailReportResponseDto &&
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
    return (newBuiltValueToStringHelper(r'LeaveDetailReportResponseDto')
          ..add('from', from)
          ..add('to', to)
          ..add('items', items))
        .toString();
  }
}

class LeaveDetailReportResponseDtoBuilder
    implements
        Builder<LeaveDetailReportResponseDto,
            LeaveDetailReportResponseDtoBuilder> {
  _$LeaveDetailReportResponseDto? _$v;

  String? _from;
  String? get from => _$this._from;
  set from(String? from) => _$this._from = from;

  String? _to;
  String? get to => _$this._to;
  set to(String? to) => _$this._to = to;

  ListBuilder<LeaveDetailRowDto>? _items;
  ListBuilder<LeaveDetailRowDto> get items =>
      _$this._items ??= new ListBuilder<LeaveDetailRowDto>();
  set items(ListBuilder<LeaveDetailRowDto>? items) => _$this._items = items;

  LeaveDetailReportResponseDtoBuilder() {
    LeaveDetailReportResponseDto._defaults(this);
  }

  LeaveDetailReportResponseDtoBuilder get _$this {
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
  void replace(LeaveDetailReportResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$LeaveDetailReportResponseDto;
  }

  @override
  void update(void Function(LeaveDetailReportResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  LeaveDetailReportResponseDto build() => _build();

  _$LeaveDetailReportResponseDto _build() {
    _$LeaveDetailReportResponseDto _$result;
    try {
      _$result = _$v ??
          new _$LeaveDetailReportResponseDto._(
              from: BuiltValueNullFieldError.checkNotNull(
                  from, r'LeaveDetailReportResponseDto', 'from'),
              to: BuiltValueNullFieldError.checkNotNull(
                  to, r'LeaveDetailReportResponseDto', 'to'),
              items: items.build());
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'items';
        items.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'LeaveDetailReportResponseDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
