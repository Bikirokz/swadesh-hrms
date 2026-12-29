// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'revoke_leave_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$RevokeLeaveDto extends RevokeLeaveDto {
  @override
  final String reason;

  factory _$RevokeLeaveDto([void Function(RevokeLeaveDtoBuilder)? updates]) =>
      (new RevokeLeaveDtoBuilder()..update(updates))._build();

  _$RevokeLeaveDto._({required this.reason}) : super._() {
    BuiltValueNullFieldError.checkNotNull(reason, r'RevokeLeaveDto', 'reason');
  }

  @override
  RevokeLeaveDto rebuild(void Function(RevokeLeaveDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  RevokeLeaveDtoBuilder toBuilder() =>
      new RevokeLeaveDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is RevokeLeaveDto && reason == other.reason;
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
    return (newBuiltValueToStringHelper(r'RevokeLeaveDto')
          ..add('reason', reason))
        .toString();
  }
}

class RevokeLeaveDtoBuilder
    implements Builder<RevokeLeaveDto, RevokeLeaveDtoBuilder> {
  _$RevokeLeaveDto? _$v;

  String? _reason;
  String? get reason => _$this._reason;
  set reason(String? reason) => _$this._reason = reason;

  RevokeLeaveDtoBuilder() {
    RevokeLeaveDto._defaults(this);
  }

  RevokeLeaveDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _reason = $v.reason;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(RevokeLeaveDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$RevokeLeaveDto;
  }

  @override
  void update(void Function(RevokeLeaveDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  RevokeLeaveDto build() => _build();

  _$RevokeLeaveDto _build() {
    final _$result = _$v ??
        new _$RevokeLeaveDto._(
            reason: BuiltValueNullFieldError.checkNotNull(
                reason, r'RevokeLeaveDto', 'reason'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
