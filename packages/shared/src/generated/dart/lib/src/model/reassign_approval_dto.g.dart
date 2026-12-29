// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'reassign_approval_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$ReassignApprovalDto extends ReassignApprovalDto {
  @override
  final String assigneeId;
  @override
  final String reason;

  factory _$ReassignApprovalDto(
          [void Function(ReassignApprovalDtoBuilder)? updates]) =>
      (new ReassignApprovalDtoBuilder()..update(updates))._build();

  _$ReassignApprovalDto._({required this.assigneeId, required this.reason})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        assigneeId, r'ReassignApprovalDto', 'assigneeId');
    BuiltValueNullFieldError.checkNotNull(
        reason, r'ReassignApprovalDto', 'reason');
  }

  @override
  ReassignApprovalDto rebuild(
          void Function(ReassignApprovalDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  ReassignApprovalDtoBuilder toBuilder() =>
      new ReassignApprovalDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is ReassignApprovalDto &&
        assigneeId == other.assigneeId &&
        reason == other.reason;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, assigneeId.hashCode);
    _$hash = $jc(_$hash, reason.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'ReassignApprovalDto')
          ..add('assigneeId', assigneeId)
          ..add('reason', reason))
        .toString();
  }
}

class ReassignApprovalDtoBuilder
    implements Builder<ReassignApprovalDto, ReassignApprovalDtoBuilder> {
  _$ReassignApprovalDto? _$v;

  String? _assigneeId;
  String? get assigneeId => _$this._assigneeId;
  set assigneeId(String? assigneeId) => _$this._assigneeId = assigneeId;

  String? _reason;
  String? get reason => _$this._reason;
  set reason(String? reason) => _$this._reason = reason;

  ReassignApprovalDtoBuilder() {
    ReassignApprovalDto._defaults(this);
  }

  ReassignApprovalDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _assigneeId = $v.assigneeId;
      _reason = $v.reason;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(ReassignApprovalDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$ReassignApprovalDto;
  }

  @override
  void update(void Function(ReassignApprovalDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  ReassignApprovalDto build() => _build();

  _$ReassignApprovalDto _build() {
    final _$result = _$v ??
        new _$ReassignApprovalDto._(
            assigneeId: BuiltValueNullFieldError.checkNotNull(
                assigneeId, r'ReassignApprovalDto', 'assigneeId'),
            reason: BuiltValueNullFieldError.checkNotNull(
                reason, r'ReassignApprovalDto', 'reason'));
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
