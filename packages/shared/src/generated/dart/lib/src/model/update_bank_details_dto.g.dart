// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_bank_details_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$UpdateBankDetailsDto extends UpdateBankDetailsDto {
  @override
  final String bankAccountNo;
  @override
  final String bankIfsc;
  @override
  final String bankAccountName;

  factory _$UpdateBankDetailsDto(
          [void Function(UpdateBankDetailsDtoBuilder)? updates]) =>
      (new UpdateBankDetailsDtoBuilder()..update(updates))._build();

  _$UpdateBankDetailsDto._(
      {required this.bankAccountNo,
      required this.bankIfsc,
      required this.bankAccountName})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        bankAccountNo, r'UpdateBankDetailsDto', 'bankAccountNo');
    BuiltValueNullFieldError.checkNotNull(
        bankIfsc, r'UpdateBankDetailsDto', 'bankIfsc');
    BuiltValueNullFieldError.checkNotNull(
        bankAccountName, r'UpdateBankDetailsDto', 'bankAccountName');
  }

  @override
  UpdateBankDetailsDto rebuild(
          void Function(UpdateBankDetailsDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  UpdateBankDetailsDtoBuilder toBuilder() =>
      new UpdateBankDetailsDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is UpdateBankDetailsDto &&
        bankAccountNo == other.bankAccountNo &&
        bankIfsc == other.bankIfsc &&
        bankAccountName == other.bankAccountName;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, bankAccountNo.hashCode);
    _$hash = $jc(_$hash, bankIfsc.hashCode);
    _$hash = $jc(_$hash, bankAccountName.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'UpdateBankDetailsDto')
          ..add('bankAccountNo', bankAccountNo)
          ..add('bankIfsc', bankIfsc)
          ..add('bankAccountName', bankAccountName))
        .toString();
  }
}

class UpdateBankDetailsDtoBuilder
    implements Builder<UpdateBankDetailsDto, UpdateBankDetailsDtoBuilder> {
  _$UpdateBankDetailsDto? _$v;

  String? _bankAccountNo;
  String? get bankAccountNo => _$this._bankAccountNo;
  set bankAccountNo(String? bankAccountNo) =>
      _$this._bankAccountNo = bankAccountNo;

  String? _bankIfsc;
  String? get bankIfsc => _$this._bankIfsc;
  set bankIfsc(String? bankIfsc) => _$this._bankIfsc = bankIfsc;

  String? _bankAccountName;
  String? get bankAccountName => _$this._bankAccountName;
  set bankAccountName(String? bankAccountName) =>
      _$this._bankAccountName = bankAccountName;

  UpdateBankDetailsDtoBuilder() {
    UpdateBankDetailsDto._defaults(this);
  }

  UpdateBankDetailsDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _bankAccountNo = $v.bankAccountNo;
      _bankIfsc = $v.bankIfsc;
      _bankAccountName = $v.bankAccountName;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(UpdateBankDetailsDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$UpdateBankDetailsDto;
  }

  @override
  void update(void Function(UpdateBankDetailsDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  UpdateBankDetailsDto build() => _build();

  _$UpdateBankDetailsDto _build() {
    final _$result = _$v ??
        new _$UpdateBankDetailsDto._(
            bankAccountNo: BuiltValueNullFieldError.checkNotNull(
                bankAccountNo, r'UpdateBankDetailsDto', 'bankAccountNo'),
            bankIfsc: BuiltValueNullFieldError.checkNotNull(
                bankIfsc, r'UpdateBankDetailsDto', 'bankIfsc'),
            bankAccountName: BuiltValueNullFieldError.checkNotNull(
                bankAccountName, r'UpdateBankDetailsDto', 'bankAccountName'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
