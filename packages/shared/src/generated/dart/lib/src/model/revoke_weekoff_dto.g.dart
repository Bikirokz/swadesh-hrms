// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'revoke_weekoff_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$RevokeWeekoffDto extends RevokeWeekoffDto {
  @override
  final String reason;

  factory _$RevokeWeekoffDto(
          [void Function(RevokeWeekoffDtoBuilder)? updates]) =>
      (new RevokeWeekoffDtoBuilder()..update(updates))._build();

  _$RevokeWeekoffDto._({required this.reason}) : super._() {
    BuiltValueNullFieldError.checkNotNull(
        reason, r'RevokeWeekoffDto', 'reason');
  }

  @override
  RevokeWeekoffDto rebuild(void Function(RevokeWeekoffDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  RevokeWeekoffDtoBuilder toBuilder() =>
      new RevokeWeekoffDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is RevokeWeekoffDto && reason == other.reason;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, reason.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'RevokeWeekoffDto')
          ..add('reason', reason))
        .toString();
  }
}

class RevokeWeekoffDtoBuilder
    implements Builder<RevokeWeekoffDto, RevokeWeekoffDtoBuilder> {
  _$RevokeWeekoffDto? _$v;

  String? _reason;
  String? get reason => _$this._reason;
  set reason(String? reason) => _$this._reason = reason;

  RevokeWeekoffDtoBuilder() {
    RevokeWeekoffDto._defaults(this);
  }

  RevokeWeekoffDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _reason = $v.reason;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(RevokeWeekoffDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$RevokeWeekoffDto;
  }

  @override
  void update(void Function(RevokeWeekoffDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  RevokeWeekoffDto build() => _build();

  _$RevokeWeekoffDto _build() {
    final _$result = _$v ??
        new _$RevokeWeekoffDto._(
            reason: BuiltValueNullFieldError.checkNotNull(
                reason, r'RevokeWeekoffDto', 'reason'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
