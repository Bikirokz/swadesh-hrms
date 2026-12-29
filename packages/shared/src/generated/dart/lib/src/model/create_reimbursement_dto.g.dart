// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_reimbursement_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CreateReimbursementDto extends CreateReimbursementDto {
  @override
  final String fromDate;
  @override
  final String toDate;

  factory _$CreateReimbursementDto(
          [void Function(CreateReimbursementDtoBuilder)? updates]) =>
      (new CreateReimbursementDtoBuilder()..update(updates))._build();

  _$CreateReimbursementDto._({required this.fromDate, required this.toDate})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        fromDate, r'CreateReimbursementDto', 'fromDate');
    BuiltValueNullFieldError.checkNotNull(
        toDate, r'CreateReimbursementDto', 'toDate');
  }

  @override
  CreateReimbursementDto rebuild(
          void Function(CreateReimbursementDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CreateReimbursementDtoBuilder toBuilder() =>
      new CreateReimbursementDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CreateReimbursementDto &&
        fromDate == other.fromDate &&
        toDate == other.toDate;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, fromDate.hashCode);
    _$hash = $jc(_$hash, toDate.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CreateReimbursementDto')
          ..add('fromDate', fromDate)
          ..add('toDate', toDate))
        .toString();
  }
}

class CreateReimbursementDtoBuilder
    implements Builder<CreateReimbursementDto, CreateReimbursementDtoBuilder> {
  _$CreateReimbursementDto? _$v;

  String? _fromDate;
  String? get fromDate => _$this._fromDate;
  set fromDate(String? fromDate) => _$this._fromDate = fromDate;

  String? _toDate;
  String? get toDate => _$this._toDate;
  set toDate(String? toDate) => _$this._toDate = toDate;

  CreateReimbursementDtoBuilder() {
    CreateReimbursementDto._defaults(this);
  }

  CreateReimbursementDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _fromDate = $v.fromDate;
      _toDate = $v.toDate;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CreateReimbursementDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$CreateReimbursementDto;
  }

  @override
  void update(void Function(CreateReimbursementDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CreateReimbursementDto build() => _build();

  _$CreateReimbursementDto _build() {
    final _$result = _$v ??
        new _$CreateReimbursementDto._(
            fromDate: BuiltValueNullFieldError.checkNotNull(
                fromDate, r'CreateReimbursementDto', 'fromDate'),
            toDate: BuiltValueNullFieldError.checkNotNull(
                toDate, r'CreateReimbursementDto', 'toDate'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
