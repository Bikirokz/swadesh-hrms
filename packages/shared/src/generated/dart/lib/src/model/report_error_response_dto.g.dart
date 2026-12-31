// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'report_error_response_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$ReportErrorResponseDto extends ReportErrorResponseDto {
  @override
  final String code;
  @override
  final String message;
  @override
  final BuiltMap<String, JsonObject?> details;

  factory _$ReportErrorResponseDto(
          [void Function(ReportErrorResponseDtoBuilder)? updates]) =>
      (new ReportErrorResponseDtoBuilder()..update(updates))._build();

  _$ReportErrorResponseDto._(
      {required this.code, required this.message, required this.details})
      : super._() {
    BuiltValueNullFieldError.checkNotNull(
        code, r'ReportErrorResponseDto', 'code');
    BuiltValueNullFieldError.checkNotNull(
        message, r'ReportErrorResponseDto', 'message');
    BuiltValueNullFieldError.checkNotNull(
        details, r'ReportErrorResponseDto', 'details');
  }

  @override
  ReportErrorResponseDto rebuild(
          void Function(ReportErrorResponseDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  ReportErrorResponseDtoBuilder toBuilder() =>
      new ReportErrorResponseDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is ReportErrorResponseDto &&
        code == other.code &&
        message == other.message &&
        details == other.details;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, code.hashCode);
    _$hash = $jc(_$hash, message.hashCode);
    _$hash = $jc(_$hash, details.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'ReportErrorResponseDto')
          ..add('code', code)
          ..add('message', message)
          ..add('details', details))
        .toString();
  }
}

class ReportErrorResponseDtoBuilder
    implements Builder<ReportErrorResponseDto, ReportErrorResponseDtoBuilder> {
  _$ReportErrorResponseDto? _$v;

  String? _code;
  String? get code => _$this._code;
  set code(String? code) => _$this._code = code;

  String? _message;
  String? get message => _$this._message;
  set message(String? message) => _$this._message = message;

  MapBuilder<String, JsonObject?>? _details;
  MapBuilder<String, JsonObject?> get details =>
      _$this._details ??= new MapBuilder<String, JsonObject?>();
  set details(MapBuilder<String, JsonObject?>? details) =>
      _$this._details = details;

  ReportErrorResponseDtoBuilder() {
    ReportErrorResponseDto._defaults(this);
  }

  ReportErrorResponseDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _code = $v.code;
      _message = $v.message;
      _details = $v.details.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(ReportErrorResponseDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$ReportErrorResponseDto;
  }

  @override
  void update(void Function(ReportErrorResponseDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  ReportErrorResponseDto build() => _build();

  _$ReportErrorResponseDto _build() {
    _$ReportErrorResponseDto _$result;
    try {
      _$result = _$v ??
          new _$ReportErrorResponseDto._(
              code: BuiltValueNullFieldError.checkNotNull(
                  code, r'ReportErrorResponseDto', 'code'),
              message: BuiltValueNullFieldError.checkNotNull(
                  message, r'ReportErrorResponseDto', 'message'),
              details: details.build());
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'details';
        details.build();
      } catch (e) {
        throw new BuiltValueNestedFieldError(
            r'ReportErrorResponseDto', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
