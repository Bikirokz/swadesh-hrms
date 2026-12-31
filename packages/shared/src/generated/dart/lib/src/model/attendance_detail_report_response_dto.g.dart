// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'attendance_detail_report_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$AttendanceDetailReportResponseDto
    extends AttendanceDetailReportResponseDto {
  @override
  final String from;
  @override
  final String to;
  @override
  final BuiltList<AttendanceDetailRowDto> items;

  factory _$AttendanceDetailReportResponseDto(
          [void Function(AttendanceDetailReportResponseDtoBuilder)? updates]) =>
      (new AttendanceDetailReportResponseDtoBuilder()..update(updates))
          ._build();

  _$AttendanceDetailReportResponseDto._(
      {required this.from, required this.to, required this.items})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        from, r'AttendanceDetailReportResponseDto', 'from');
    BuiltValueNullFieldError.checkNotNull(
        to, r'AttendanceDetailReportResponseDto', 'to');
    BuiltValueNullFieldError.checkNotNull(
        items, r'AttendanceDetailReportResponseDto', 'items');
  }

  @override
  AttendanceDetailReportResponseDto rebuild(
          void Function(AttendanceDetailReportResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AttendanceDetailReportResponseDtoBuilder toBuilder() =>
      new AttendanceDetailReportResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AttendanceDetailReportResponseDto &&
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
    return (newBuiltValueToStringHelper(r'AttendanceDetailReportResponseDto')
          ..add('from', from)
          ..add('to', to)
          ..add('items', items))
        .toString();
  }
}

class AttendanceDetailReportResponseDtoBuilder
    implements
        Builder<AttendanceDetailReportResponseDto,
            AttendanceDetailReportResponseDtoBuilder> {
  _$AttendanceDetailReportResponseDto? _$v;

  String? _from;
  String? get from => _$this._from;
  set from(String? from) => _$this._from = from;

  String? _to;
  String? get to => _$this._to;
  set to(String? to) => _$this._to = to;

  ListBuilder<AttendanceDetailRowDto>? _items;
  ListBuilder<AttendanceDetailRowDto> get items =>
      _$this._items ??= new ListBuilder<AttendanceDetailRowDto>();
  set items(ListBuilder<AttendanceDetailRowDto>? items) =>
      _$this._items = items;

  AttendanceDetailReportResponseDtoBuilder() {
    AttendanceDetailReportResponseDto._defaults(this);
  }

  AttendanceDetailReportResponseDtoBuilder get _$this {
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
  void replace(AttendanceDetailReportResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$AttendanceDetailReportResponseDto;
  }

  @override
  void update(
      void Function(AttendanceDetailReportResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  AttendanceDetailReportResponseDto build() => _build();

  _$AttendanceDetailReportResponseDto _build() {
    _$AttendanceDetailReportResponseDto _$result;
    try {
      _$result = _$v ??
          new _$AttendanceDetailReportResponseDto._(
              from: BuiltValueNullFieldError.checkNotNull(
                  from, r'AttendanceDetailReportResponseDto', 'from'),
              to: BuiltValueNullFieldError.checkNotNull(
                  to, r'AttendanceDetailReportResponseDto', 'to'),
              items: items.build());
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'items';
        items.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'AttendanceDetailReportResponseDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
