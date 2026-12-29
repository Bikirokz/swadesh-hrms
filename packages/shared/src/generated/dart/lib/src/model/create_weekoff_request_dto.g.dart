// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_weekoff_request_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CreateWeekoffRequestDto extends CreateWeekoffRequestDto {
  @override
  final String weekoffDate;
  @override
  final String reason;

  factory _$CreateWeekoffRequestDto(
          [void Function(CreateWeekoffRequestDtoBuilder)? updates]) =>
      (new CreateWeekoffRequestDtoBuilder()..update(updates))._build();

  _$CreateWeekoffRequestDto._({required this.weekoffDate, required this.reason})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        weekoffDate, r'CreateWeekoffRequestDto', 'weekoffDate');
    BuiltValueNullFieldError.checkNotNull(
        reason, r'CreateWeekoffRequestDto', 'reason');
  }

  @override
  CreateWeekoffRequestDto rebuild(
          void Function(CreateWeekoffRequestDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CreateWeekoffRequestDtoBuilder toBuilder() =>
      new CreateWeekoffRequestDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CreateWeekoffRequestDto &&
        weekoffDate == other.weekoffDate &&
        reason == other.reason;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, weekoffDate.hashCode);
    _$hash = $jc(_$hash, reason.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CreateWeekoffRequestDto')
          ..add('weekoffDate', weekoffDate)
          ..add('reason', reason))
        .toString();
  }
}

class CreateWeekoffRequestDtoBuilder
    implements
        Builder<CreateWeekoffRequestDto, CreateWeekoffRequestDtoBuilder> {
  _$CreateWeekoffRequestDto? _$v;

  String? _weekoffDate;
  String? get weekoffDate => _$this._weekoffDate;
  set weekoffDate(String? weekoffDate) => _$this._weekoffDate = weekoffDate;

  String? _reason;
  String? get reason => _$this._reason;
  set reason(String? reason) => _$this._reason = reason;

  CreateWeekoffRequestDtoBuilder() {
    CreateWeekoffRequestDto._defaults(this);
  }

  CreateWeekoffRequestDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _weekoffDate = $v.weekoffDate;
      _reason = $v.reason;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CreateWeekoffRequestDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$CreateWeekoffRequestDto;
  }

  @override
  void update(void Function(CreateWeekoffRequestDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CreateWeekoffRequestDto build() => _build();

  _$CreateWeekoffRequestDto _build() {
    final _$result = _$v ??
        new _$CreateWeekoffRequestDto._(
            weekoffDate: BuiltValueNullFieldError.checkNotNull(
                weekoffDate, r'CreateWeekoffRequestDto', 'weekoffDate'),
            reason: BuiltValueNullFieldError.checkNotNull(
                reason, r'CreateWeekoffRequestDto', 'reason'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
