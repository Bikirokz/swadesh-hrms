// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'generate_payout_sheet_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const GeneratePayoutSheetDtoPaymentModeEnum
    _$generatePayoutSheetDtoPaymentModeEnum_NEFT =
    const GeneratePayoutSheetDtoPaymentModeEnum._('NEFT');
const GeneratePayoutSheetDtoPaymentModeEnum
    _$generatePayoutSheetDtoPaymentModeEnum_IMPS =
    const GeneratePayoutSheetDtoPaymentModeEnum._('IMPS');

GeneratePayoutSheetDtoPaymentModeEnum
    _$generatePayoutSheetDtoPaymentModeEnumValueOf(String name) {
  switch (name) {
    case 'NEFT':
      return _$generatePayoutSheetDtoPaymentModeEnum_NEFT;
    case 'IMPS':
      return _$generatePayoutSheetDtoPaymentModeEnum_IMPS;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<GeneratePayoutSheetDtoPaymentModeEnum>
    _$generatePayoutSheetDtoPaymentModeEnumValues = new BuiltSet<
        GeneratePayoutSheetDtoPaymentModeEnum>(const <GeneratePayoutSheetDtoPaymentModeEnum>[
  _$generatePayoutSheetDtoPaymentModeEnum_NEFT,
  _$generatePayoutSheetDtoPaymentModeEnum_IMPS,
]);

Serializer<GeneratePayoutSheetDtoPaymentModeEnum>
    _$generatePayoutSheetDtoPaymentModeEnumSerializer =
    new _$GeneratePayoutSheetDtoPaymentModeEnumSerializer();

class _$GeneratePayoutSheetDtoPaymentModeEnumSerializer
    implements PrimitiveSerializer<GeneratePayoutSheetDtoPaymentModeEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'NEFT': 'NEFT',
    'IMPS': 'IMPS',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'NEFT': 'NEFT',
    'IMPS': 'IMPS',
  };

  @override
  final Iterable<Type> types = const <Type>[
    GeneratePayoutSheetDtoPaymentModeEnum
  ];
  @override
  final String wireName = 'GeneratePayoutSheetDtoPaymentModeEnum';

  @override
  Object serialize(
          Serializers serializers, GeneratePayoutSheetDtoPaymentModeEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  GeneratePayoutSheetDtoPaymentModeEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      GeneratePayoutSheetDtoPaymentModeEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$GeneratePayoutSheetDto extends GeneratePayoutSheetDto {
  @override
  final String? format;
  @override
  final GeneratePayoutSheetDtoPaymentModeEnum? paymentMode;

  factory _$GeneratePayoutSheetDto(
          [void Function(GeneratePayoutSheetDtoBuilder)? updates]) =>
      (new GeneratePayoutSheetDtoBuilder()..update(updates))._build();

  _$GeneratePayoutSheetDto._({this.format, this.paymentMode}) : super._();

  @override
  GeneratePayoutSheetDto rebuild(
          void Function(GeneratePayoutSheetDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  GeneratePayoutSheetDtoBuilder toBuilder() =>
      new GeneratePayoutSheetDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is GeneratePayoutSheetDto &&
        format == other.format &&
        paymentMode == other.paymentMode;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, format.hashCode);
    _$hash = $jc(_$hash, paymentMode.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'GeneratePayoutSheetDto')
          ..add('format', format)
          ..add('paymentMode', paymentMode))
        .toString();
  }
}

class GeneratePayoutSheetDtoBuilder
    implements Builder<GeneratePayoutSheetDto, GeneratePayoutSheetDtoBuilder> {
  _$GeneratePayoutSheetDto? _$v;

  String? _format;
  String? get format => _$this._format;
  set format(String? format) => _$this._format = format;

  GeneratePayoutSheetDtoPaymentModeEnum? _paymentMode;
  GeneratePayoutSheetDtoPaymentModeEnum? get paymentMode => _$this._paymentMode;
  set paymentMode(GeneratePayoutSheetDtoPaymentModeEnum? paymentMode) =>
      _$this._paymentMode = paymentMode;

  GeneratePayoutSheetDtoBuilder() {
    GeneratePayoutSheetDto._defaults(this);
  }

  GeneratePayoutSheetDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _format = $v.format;
      _paymentMode = $v.paymentMode;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(GeneratePayoutSheetDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$GeneratePayoutSheetDto;
  }

  @override
  void update(void Function(GeneratePayoutSheetDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  GeneratePayoutSheetDto build() => _build();

  _$GeneratePayoutSheetDto _build() {
    final _$result = _$v ??
        new _$GeneratePayoutSheetDto._(
            format: format, paymentMode: paymentMode);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
