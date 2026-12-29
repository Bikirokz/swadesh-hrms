// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_payroll_item_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$UpdatePayrollItemDto extends UpdatePayrollItemDto {
  @override
  final num? pfPaise;
  @override
  final num? esiPaise;
  @override
  final num? ptPaise;
  @override
  final num? tdsPaise;
  @override
  final BuiltList<DeductionItemDto>? otherDeductions;
  @override
  final String reason;

  factory _$UpdatePayrollItemDto(
          [void Function(UpdatePayrollItemDtoBuilder)? updates]) =>
      (new UpdatePayrollItemDtoBuilder()..update(updates))._build();

  _$UpdatePayrollItemDto._(
      {this.pfPaise,
      this.esiPaise,
      this.ptPaise,
      this.tdsPaise,
      this.otherDeductions,
      required this.reason})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        reason, r'UpdatePayrollItemDto', 'reason');
  }

  @override
  UpdatePayrollItemDto rebuild(
          void Function(UpdatePayrollItemDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  UpdatePayrollItemDtoBuilder toBuilder() =>
      new UpdatePayrollItemDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is UpdatePayrollItemDto &&
        pfPaise == other.pfPaise &&
        esiPaise == other.esiPaise &&
        ptPaise == other.ptPaise &&
        tdsPaise == other.tdsPaise &&
        otherDeductions == other.otherDeductions &&
        reason == other.reason;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, pfPaise.hashCode);
    _$hash = $jc(_$hash, esiPaise.hashCode);
    _$hash = $jc(_$hash, ptPaise.hashCode);
    _$hash = $jc(_$hash, tdsPaise.hashCode);
    _$hash = $jc(_$hash, otherDeductions.hashCode);
    _$hash = $jc(_$hash, reason.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'UpdatePayrollItemDto')
          ..add('pfPaise', pfPaise)
          ..add('esiPaise', esiPaise)
          ..add('ptPaise', ptPaise)
          ..add('tdsPaise', tdsPaise)
          ..add('otherDeductions', otherDeductions)
          ..add('reason', reason))
        .toString();
  }
}

class UpdatePayrollItemDtoBuilder
    implements Builder<UpdatePayrollItemDto, UpdatePayrollItemDtoBuilder> {
  _$UpdatePayrollItemDto? _$v;

  num? _pfPaise;
  num? get pfPaise => _$this._pfPaise;
  set pfPaise(num? pfPaise) => _$this._pfPaise = pfPaise;

  num? _esiPaise;
  num? get esiPaise => _$this._esiPaise;
  set esiPaise(num? esiPaise) => _$this._esiPaise = esiPaise;

  num? _ptPaise;
  num? get ptPaise => _$this._ptPaise;
  set ptPaise(num? ptPaise) => _$this._ptPaise = ptPaise;

  num? _tdsPaise;
  num? get tdsPaise => _$this._tdsPaise;
  set tdsPaise(num? tdsPaise) => _$this._tdsPaise = tdsPaise;

  ListBuilder<DeductionItemDto>? _otherDeductions;
  ListBuilder<DeductionItemDto> get otherDeductions =>
      _$this._otherDeductions ??= new ListBuilder<DeductionItemDto>();
  set otherDeductions(ListBuilder<DeductionItemDto>? otherDeductions) =>
      _$this._otherDeductions = otherDeductions;

  String? _reason;
  String? get reason => _$this._reason;
  set reason(String? reason) => _$this._reason = reason;

  UpdatePayrollItemDtoBuilder() {
    UpdatePayrollItemDto._defaults(this);
  }

  UpdatePayrollItemDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _pfPaise = $v.pfPaise;
      _esiPaise = $v.esiPaise;
      _ptPaise = $v.ptPaise;
      _tdsPaise = $v.tdsPaise;
      _otherDeductions = $v.otherDeductions?.toBuilder();
      _reason = $v.reason;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(UpdatePayrollItemDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$UpdatePayrollItemDto;
  }

  @override
  void update(void Function(UpdatePayrollItemDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  UpdatePayrollItemDto build() => _build();

  _$UpdatePayrollItemDto _build() {
    _$UpdatePayrollItemDto _$result;
    try {
      _$result = _$v ??
          new _$UpdatePayrollItemDto._(
              pfPaise: pfPaise,
              esiPaise: esiPaise,
              ptPaise: ptPaise,
              tdsPaise: tdsPaise,
              otherDeductions: _otherDeductions?.build(),
              reason: BuiltValueNullFieldError.checkNotNull(
                  reason, r'UpdatePayrollItemDto', 'reason'));
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'otherDeductions';
        _otherDeductions?.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'UpdatePayrollItemDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
