// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'approval_decision_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$ApprovalDecisionDto extends ApprovalDecisionDto {
  @override
  final String? comment;

  factory _$ApprovalDecisionDto(
          [void Function(ApprovalDecisionDtoBuilder)? updates]) =>
      (new ApprovalDecisionDtoBuilder()..update(updates))._build();

  _$ApprovalDecisionDto._({this.comment}) : super._();

  @override
  ApprovalDecisionDto rebuild(
          void Function(ApprovalDecisionDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  ApprovalDecisionDtoBuilder toBuilder() =>
      new ApprovalDecisionDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is ApprovalDecisionDto && comment == other.comment;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, comment.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'ApprovalDecisionDto')
          ..add('comment', comment))
        .toString();
  }
}

class ApprovalDecisionDtoBuilder
    implements Builder<ApprovalDecisionDto, ApprovalDecisionDtoBuilder> {
  _$ApprovalDecisionDto? _$v;

  String? _comment;
  String? get comment => _$this._comment;
  set comment(String? comment) => _$this._comment = comment;

  ApprovalDecisionDtoBuilder() {
    ApprovalDecisionDto._defaults(this);
  }

  ApprovalDecisionDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _comment = $v.comment;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(ApprovalDecisionDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$ApprovalDecisionDto;
  }

  @override
  void update(void Function(ApprovalDecisionDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  ApprovalDecisionDto build() => _build();

  _$ApprovalDecisionDto _build() {
    final _$result = _$v ?? new _$ApprovalDecisionDto._(comment: comment);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
