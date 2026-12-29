// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'deduction_item_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$DeductionItemDto extends DeductionItemDto {
  @override
  final String name;
  @override
  final num amountPaise;

  factory _$DeductionItemDto(
          [void Function(DeductionItemDtoBuilder)? updates]) =>
      (new DeductionItemDtoBuilder()..update(updates))._build();

  _$DeductionItemDto._({required this.name, required this.amountPaise})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(name, r'DeductionItemDto', 'name');
    BuiltValueNullFieldError.checkNotNull(
        amountPaise, r'DeductionItemDto', 'amountPaise');
  }

  @override
  DeductionItemDto rebuild(void Function(DeductionItemDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  DeductionItemDtoBuilder toBuilder() =>
      new DeductionItemDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is DeductionItemDto &&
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
    return (newBuiltValueToStringHelper(r'DeductionItemDto')
          ..add('name', name)
          ..add('amountPaise', amountPaise))
        .toString();
  }
}

class DeductionItemDtoBuilder
    implements Builder<DeductionItemDto, DeductionItemDtoBuilder> {
  _$DeductionItemDto? _$v;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  num? _amountPaise;
  num? get amountPaise => _$this._amountPaise;
  set amountPaise(num? amountPaise) => _$this._amountPaise = amountPaise;

  DeductionItemDtoBuilder() {
    DeductionItemDto._defaults(this);
  }

  DeductionItemDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _name = $v.name;
      _amountPaise = $v.amountPaise;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(DeductionItemDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$DeductionItemDto;
  }

  @override
  void update(void Function(DeductionItemDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  DeductionItemDto build() => _build();

  _$DeductionItemDto _build() {
    final _$result = _$v ??
        new _$DeductionItemDto._(
            name: BuiltValueNullFieldError.checkNotNull(
                name, r'DeductionItemDto', 'name'),
            amountPaise: BuiltValueNullFieldError.checkNotNull(
                amountPaise, r'DeductionItemDto', 'amountPaise'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
