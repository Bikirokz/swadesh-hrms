// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_correction_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CreateCorrectionDto extends CreateCorrectionDto {
  @override
  final String date;
  @override
  final String? requestedCheckIn;
  @override
  final String? requestedCheckOut;
  @override
  final String reason;

  factory _$CreateCorrectionDto(
          [void Function(CreateCorrectionDtoBuilder)? updates]) =>
      (new CreateCorrectionDtoBuilder()..update(updates))._build();

  _$CreateCorrectionDto._(
      {required this.date,
      this.requestedCheckIn,
      this.requestedCheckOut,
      required this.reason})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(date, r'CreateCorrectionDto', 'date');
    BuiltValueNullFieldError.checkNotNull(
        reason, r'CreateCorrectionDto', 'reason');
  }

  @override
  CreateCorrectionDto rebuild(
          void Function(CreateCorrectionDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CreateCorrectionDtoBuilder toBuilder() =>
      new CreateCorrectionDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CreateCorrectionDto &&
        date == other.date &&
        requestedCheckIn == other.requestedCheckIn &&
        requestedCheckOut == other.requestedCheckOut &&
        reason == other.reason;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, date.hashCode);
    _$hash = $jc(_$hash, requestedCheckIn.hashCode);
    _$hash = $jc(_$hash, requestedCheckOut.hashCode);
    _$hash = $jc(_$hash, reason.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CreateCorrectionDto')
          ..add('date', date)
          ..add('requestedCheckIn', requestedCheckIn)
          ..add('requestedCheckOut', requestedCheckOut)
          ..add('reason', reason))
        .toString();
  }
}

class CreateCorrectionDtoBuilder
    implements Builder<CreateCorrectionDto, CreateCorrectionDtoBuilder> {
  _$CreateCorrectionDto? _$v;

  String? _date;
  String? get date => _$this._date;
  set date(String? date) => _$this._date = date;

  String? _requestedCheckIn;
  String? get requestedCheckIn => _$this._requestedCheckIn;
  set requestedCheckIn(String? requestedCheckIn) =>
      _$this._requestedCheckIn = requestedCheckIn;

  String? _requestedCheckOut;
  String? get requestedCheckOut => _$this._requestedCheckOut;
  set requestedCheckOut(String? requestedCheckOut) =>
      _$this._requestedCheckOut = requestedCheckOut;

  String? _reason;
  String? get reason => _$this._reason;
  set reason(String? reason) => _$this._reason = reason;

  CreateCorrectionDtoBuilder() {
    CreateCorrectionDto._defaults(this);
  }

  CreateCorrectionDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _date = $v.date;
      _requestedCheckIn = $v.requestedCheckIn;
      _requestedCheckOut = $v.requestedCheckOut;
      _reason = $v.reason;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CreateCorrectionDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$CreateCorrectionDto;
  }

  @override
  void update(void Function(CreateCorrectionDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CreateCorrectionDto build() => _build();

  _$CreateCorrectionDto _build() {
    final _$result = _$v ??
        new _$CreateCorrectionDto._(
            date: BuiltValueNullFieldError.checkNotNull(
                date, r'CreateCorrectionDto', 'date'),
            requestedCheckIn: requestedCheckIn,
            requestedCheckOut: requestedCheckOut,
            reason: BuiltValueNullFieldError.checkNotNull(
                reason, r'CreateCorrectionDto', 'reason'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
