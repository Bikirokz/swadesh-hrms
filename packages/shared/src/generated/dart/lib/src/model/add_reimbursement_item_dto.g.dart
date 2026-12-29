// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'add_reimbursement_item_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const AddReimbursementItemDtoCategoryEnum
    _$addReimbursementItemDtoCategoryEnum_travel =
    const AddReimbursementItemDtoCategoryEnum._('travel');
const AddReimbursementItemDtoCategoryEnum
    _$addReimbursementItemDtoCategoryEnum_food =
    const AddReimbursementItemDtoCategoryEnum._('food');
const AddReimbursementItemDtoCategoryEnum
    _$addReimbursementItemDtoCategoryEnum_accommodation =
    const AddReimbursementItemDtoCategoryEnum._('accommodation');
const AddReimbursementItemDtoCategoryEnum
    _$addReimbursementItemDtoCategoryEnum_fuel =
    const AddReimbursementItemDtoCategoryEnum._('fuel');
const AddReimbursementItemDtoCategoryEnum
    _$addReimbursementItemDtoCategoryEnum_other =
    const AddReimbursementItemDtoCategoryEnum._('other');

AddReimbursementItemDtoCategoryEnum
    _$addReimbursementItemDtoCategoryEnumValueOf(String name) {
  switch (name) {
    case 'travel':
      return _$addReimbursementItemDtoCategoryEnum_travel;
    case 'food':
      return _$addReimbursementItemDtoCategoryEnum_food;
    case 'accommodation':
      return _$addReimbursementItemDtoCategoryEnum_accommodation;
    case 'fuel':
      return _$addReimbursementItemDtoCategoryEnum_fuel;
    case 'other':
      return _$addReimbursementItemDtoCategoryEnum_other;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<AddReimbursementItemDtoCategoryEnum>
    _$addReimbursementItemDtoCategoryEnumValues = new BuiltSet<
        AddReimbursementItemDtoCategoryEnum>(const <AddReimbursementItemDtoCategoryEnum>[
  _$addReimbursementItemDtoCategoryEnum_travel,
  _$addReimbursementItemDtoCategoryEnum_food,
  _$addReimbursementItemDtoCategoryEnum_accommodation,
  _$addReimbursementItemDtoCategoryEnum_fuel,
  _$addReimbursementItemDtoCategoryEnum_other,
]);

Serializer<AddReimbursementItemDtoCategoryEnum>
    _$addReimbursementItemDtoCategoryEnumSerializer =
    new _$AddReimbursementItemDtoCategoryEnumSerializer();

class _$AddReimbursementItemDtoCategoryEnumSerializer
    implements PrimitiveSerializer<AddReimbursementItemDtoCategoryEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'travel': 'Travel',
    'food': 'Food',
    'accommodation': 'Accommodation',
    'fuel': 'Fuel',
    'other': 'Other',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'Travel': 'travel',
    'Food': 'food',
    'Accommodation': 'accommodation',
    'Fuel': 'fuel',
    'Other': 'other',
  };

  @override
  final Iterable<Type> types = const <Type>[
    AddReimbursementItemDtoCategoryEnum
  ];
  @override
  final String wireName = 'AddReimbursementItemDtoCategoryEnum';

  @override
  Object serialize(
          Serializers serializers, AddReimbursementItemDtoCategoryEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  AddReimbursementItemDtoCategoryEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      AddReimbursementItemDtoCategoryEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$AddReimbursementItemDto extends AddReimbursementItemDto {
  @override
  final String expenseDate;
  @override
  final AddReimbursementItemDtoCategoryEnum category;
  @override
  final String description;
  @override
  final num originalAmount;
  @override
  final String billFileId;

  factory _$AddReimbursementItemDto(
          [void Function(AddReimbursementItemDtoBuilder)? updates]) =>
      (new AddReimbursementItemDtoBuilder()..update(updates))._build();

  _$AddReimbursementItemDto._(
      {required this.expenseDate,
      required this.category,
      required this.description,
      required this.originalAmount,
      required this.billFileId})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        expenseDate, r'AddReimbursementItemDto', 'expenseDate');
    BuiltValueNullFieldError.checkNotNull(
        category, r'AddReimbursementItemDto', 'category');
    BuiltValueNullFieldError.checkNotNull(
        description, r'AddReimbursementItemDto', 'description');
    BuiltValueNullFieldError.checkNotNull(
        originalAmount, r'AddReimbursementItemDto', 'originalAmount');
    BuiltValueNullFieldError.checkNotNull(
        billFileId, r'AddReimbursementItemDto', 'billFileId');
  }

  @override
  AddReimbursementItemDto rebuild(
          void Function(AddReimbursementItemDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AddReimbursementItemDtoBuilder toBuilder() =>
      new AddReimbursementItemDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AddReimbursementItemDto &&
        expenseDate == other.expenseDate &&
        category == other.category &&
        description == other.description &&
        originalAmount == other.originalAmount &&
        billFileId == other.billFileId;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, expenseDate.hashCode);
    _$hash = $jc(_$hash, category.hashCode);
    _$hash = $jc(_$hash, description.hashCode);
    _$hash = $jc(_$hash, originalAmount.hashCode);
    _$hash = $jc(_$hash, billFileId.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'AddReimbursementItemDto')
          ..add('expenseDate', expenseDate)
          ..add('category', category)
          ..add('description', description)
          ..add('originalAmount', originalAmount)
          ..add('billFileId', billFileId))
        .toString();
  }
}

class AddReimbursementItemDtoBuilder
    implements
        Builder<AddReimbursementItemDto, AddReimbursementItemDtoBuilder> {
  _$AddReimbursementItemDto? _$v;

  String? _expenseDate;
  String? get expenseDate => _$this._expenseDate;
  set expenseDate(String? expenseDate) => _$this._expenseDate = expenseDate;

  AddReimbursementItemDtoCategoryEnum? _category;
  AddReimbursementItemDtoCategoryEnum? get category => _$this._category;
  set category(AddReimbursementItemDtoCategoryEnum? category) =>
      _$this._category = category;

  String? _description;
  String? get description => _$this._description;
  set description(String? description) => _$this._description = description;

  num? _originalAmount;
  num? get originalAmount => _$this._originalAmount;
  set originalAmount(num? originalAmount) =>
      _$this._originalAmount = originalAmount;

  String? _billFileId;
  String? get billFileId => _$this._billFileId;
  set billFileId(String? billFileId) => _$this._billFileId = billFileId;

  AddReimbursementItemDtoBuilder() {
    AddReimbursementItemDto._defaults(this);
  }

  AddReimbursementItemDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _expenseDate = $v.expenseDate;
      _category = $v.category;
      _description = $v.description;
      _originalAmount = $v.originalAmount;
      _billFileId = $v.billFileId;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AddReimbursementItemDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$AddReimbursementItemDto;
  }

  @override
  void update(void Function(AddReimbursementItemDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  AddReimbursementItemDto build() => _build();

  _$AddReimbursementItemDto _build() {
    final _$result = _$v ??
        new _$AddReimbursementItemDto._(
            expenseDate: BuiltValueNullFieldError.checkNotNull(
                expenseDate, r'AddReimbursementItemDto', 'expenseDate'),
            category: BuiltValueNullFieldError.checkNotNull(
                category, r'AddReimbursementItemDto', 'category'),
            description: BuiltValueNullFieldError.checkNotNull(
                description, r'AddReimbursementItemDto', 'description'),
            originalAmount: BuiltValueNullFieldError.checkNotNull(
                originalAmount, r'AddReimbursementItemDto', 'originalAmount'),
            billFileId: BuiltValueNullFieldError.checkNotNull(
                billFileId, r'AddReimbursementItemDto', 'billFileId'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
