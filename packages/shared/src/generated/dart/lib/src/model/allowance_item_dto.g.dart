// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'allowance_item_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$AllowanceItemDto extends AllowanceItemDto {
  @override
  final String name;
  @override
  final num amountPaise;

  factory _$AllowanceItemDto(
          [void Function(AllowanceItemDtoBuilder)? updates]) =>
      (new AllowanceItemDtoBuilder()..update(updates))._build();

  _$AllowanceItemDto._({required this.name, required this.amountPaise})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(name, r'AllowanceItemDto', 'name');
    BuiltValueNullFieldError.checkNotNull(
        amountPaise, r'AllowanceItemDto', 'amountPaise');
  }

  @override
  AllowanceItemDto rebuild(void Function(AllowanceItemDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AllowanceItemDtoBuilder toBuilder() =>
      new AllowanceItemDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AllowanceItemDto &&
        name == other.name &&
        amountPaise == other.amountPaise;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, name.hashCode);
    _$hash = $jc(_$hash, amountPaise.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'AllowanceItemDto')
          ..add('name', name)
          ..add('amountPaise', amountPaise))
        .toString();
  }
}

class AllowanceItemDtoBuilder
    implements Builder<AllowanceItemDto, AllowanceItemDtoBuilder> {
  _$AllowanceItemDto? _$v;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  num? _amountPaise;
  num? get amountPaise => _$this._amountPaise;
  set amountPaise(num? amountPaise) => _$this._amountPaise = amountPaise;

  AllowanceItemDtoBuilder() {
    AllowanceItemDto._defaults(this);
  }

  AllowanceItemDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _name = $v.name;
      _amountPaise = $v.amountPaise;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AllowanceItemDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$AllowanceItemDto;
  }

  @override
  void update(void Function(AllowanceItemDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  AllowanceItemDto build() => _build();

  _$AllowanceItemDto _build() {
    final _$result = _$v ??
        new _$AllowanceItemDto._(
            name: BuiltValueNullFieldError.checkNotNull(
                name, r'AllowanceItemDto', 'name'),
            amountPaise: BuiltValueNullFieldError.checkNotNull(
                amountPaise, r'AllowanceItemDto', 'amountPaise'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
