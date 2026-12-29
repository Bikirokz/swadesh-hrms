// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'department_list_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$DepartmentListResponseDto extends DepartmentListResponseDto {
  @override
  final BuiltList<DepartmentResponseDto> items;

  factory _$DepartmentListResponseDto(
          [void Function(DepartmentListResponseDtoBuilder)? updates]) =>
      (new DepartmentListResponseDtoBuilder()..update(updates))._build();

  _$DepartmentListResponseDto._({required this.items}) : super._() {
    BuiltValueNullFieldError.checkNotNull(
        items, r'DepartmentListResponseDto', 'items');
  }

  @override
  DepartmentListResponseDto rebuild(
          void Function(DepartmentListResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  DepartmentListResponseDtoBuilder toBuilder() =>
      new DepartmentListResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is DepartmentListResponseDto && items == other.items;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, items.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'DepartmentListResponseDto')
          ..add('items', items))
        .toString();
  }
}

class DepartmentListResponseDtoBuilder
    implements
        Builder<DepartmentListResponseDto, DepartmentListResponseDtoBuilder> {
  _$DepartmentListResponseDto? _$v;

  ListBuilder<DepartmentResponseDto>? _items;
  ListBuilder<DepartmentResponseDto> get items =>
      _$this._items ??= new ListBuilder<DepartmentResponseDto>();
  set items(ListBuilder<DepartmentResponseDto>? items) => _$this._items = items;

  DepartmentListResponseDtoBuilder() {
    DepartmentListResponseDto._defaults(this);
  }

  DepartmentListResponseDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _items = $v.items.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(DepartmentListResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$DepartmentListResponseDto;
  }

  @override
  void update(void Function(DepartmentListResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  DepartmentListResponseDto build() => _build();

  _$DepartmentListResponseDto _build() {
    _$DepartmentListResponseDto _$result;
    try {
      _$result = _$v ?? new _$DepartmentListResponseDto._(items: items.build());
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'items';
        items.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'DepartmentListResponseDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
