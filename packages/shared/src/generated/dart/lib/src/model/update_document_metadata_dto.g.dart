// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_document_metadata_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

const UpdateDocumentMetadataDtoCategoryEnum
    _$updateDocumentMetadataDtoCategoryEnum_IDENTITY =
    const UpdateDocumentMetadataDtoCategoryEnum._('IDENTITY');
const UpdateDocumentMetadataDtoCategoryEnum
    _$updateDocumentMetadataDtoCategoryEnum_ADDRESS_PROOF =
    const UpdateDocumentMetadataDtoCategoryEnum._('ADDRESS_PROOF');
const UpdateDocumentMetadataDtoCategoryEnum
    _$updateDocumentMetadataDtoCategoryEnum_EDUCATIONAL_CERTIFICATE =
    const UpdateDocumentMetadataDtoCategoryEnum._('EDUCATIONAL_CERTIFICATE');
const UpdateDocumentMetadataDtoCategoryEnum
    _$updateDocumentMetadataDtoCategoryEnum_EMPLOYMENT_AGREEMENT =
    const UpdateDocumentMetadataDtoCategoryEnum._('EMPLOYMENT_AGREEMENT');
const UpdateDocumentMetadataDtoCategoryEnum
    _$updateDocumentMetadataDtoCategoryEnum_JOINING_DOCUMENT =
    const UpdateDocumentMetadataDtoCategoryEnum._('JOINING_DOCUMENT');
const UpdateDocumentMetadataDtoCategoryEnum
    _$updateDocumentMetadataDtoCategoryEnum_OTHER =
    const UpdateDocumentMetadataDtoCategoryEnum._('OTHER');

UpdateDocumentMetadataDtoCategoryEnum
    _$updateDocumentMetadataDtoCategoryEnumValueOf(String name) {
  switch (name) {
    case 'IDENTITY':
      return _$updateDocumentMetadataDtoCategoryEnum_IDENTITY;
    case 'ADDRESS_PROOF':
      return _$updateDocumentMetadataDtoCategoryEnum_ADDRESS_PROOF;
    case 'EDUCATIONAL_CERTIFICATE':
      return _$updateDocumentMetadataDtoCategoryEnum_EDUCATIONAL_CERTIFICATE;
    case 'EMPLOYMENT_AGREEMENT':
      return _$updateDocumentMetadataDtoCategoryEnum_EMPLOYMENT_AGREEMENT;
    case 'JOINING_DOCUMENT':
      return _$updateDocumentMetadataDtoCategoryEnum_JOINING_DOCUMENT;
    case 'OTHER':
      return _$updateDocumentMetadataDtoCategoryEnum_OTHER;
    default:
      throw new ArgumentError(name);
  }
}

final BuiltSet<UpdateDocumentMetadataDtoCategoryEnum>
    _$updateDocumentMetadataDtoCategoryEnumValues = new BuiltSet<
        UpdateDocumentMetadataDtoCategoryEnum>(const <UpdateDocumentMetadataDtoCategoryEnum>[
  _$updateDocumentMetadataDtoCategoryEnum_IDENTITY,
  _$updateDocumentMetadataDtoCategoryEnum_ADDRESS_PROOF,
  _$updateDocumentMetadataDtoCategoryEnum_EDUCATIONAL_CERTIFICATE,
  _$updateDocumentMetadataDtoCategoryEnum_EMPLOYMENT_AGREEMENT,
  _$updateDocumentMetadataDtoCategoryEnum_JOINING_DOCUMENT,
  _$updateDocumentMetadataDtoCategoryEnum_OTHER,
]);

Serializer<UpdateDocumentMetadataDtoCategoryEnum>
    _$updateDocumentMetadataDtoCategoryEnumSerializer =
    new _$UpdateDocumentMetadataDtoCategoryEnumSerializer();

class _$UpdateDocumentMetadataDtoCategoryEnumSerializer
    implements PrimitiveSerializer<UpdateDocumentMetadataDtoCategoryEnum> {
  static const Map<String, Object> _toWire = const <String, Object>{
    'IDENTITY': 'IDENTITY',
    'ADDRESS_PROOF': 'ADDRESS_PROOF',
    'EDUCATIONAL_CERTIFICATE': 'EDUCATIONAL_CERTIFICATE',
    'EMPLOYMENT_AGREEMENT': 'EMPLOYMENT_AGREEMENT',
    'JOINING_DOCUMENT': 'JOINING_DOCUMENT',
    'OTHER': 'OTHER',
  };
  static const Map<Object, String> _fromWire = const <Object, String>{
    'IDENTITY': 'IDENTITY',
    'ADDRESS_PROOF': 'ADDRESS_PROOF',
    'EDUCATIONAL_CERTIFICATE': 'EDUCATIONAL_CERTIFICATE',
    'EMPLOYMENT_AGREEMENT': 'EMPLOYMENT_AGREEMENT',
    'JOINING_DOCUMENT': 'JOINING_DOCUMENT',
    'OTHER': 'OTHER',
  };

  @override
  final Iterable<Type> types = const <Type>[
    UpdateDocumentMetadataDtoCategoryEnum
  ];
  @override
  final String wireName = 'UpdateDocumentMetadataDtoCategoryEnum';

  @override
  Object serialize(
          Serializers serializers, UpdateDocumentMetadataDtoCategoryEnum object,
          {FullType specifiedType = FullType.unspecified}) =>
      _toWire[object.name] ?? object.name;

  @override
  UpdateDocumentMetadataDtoCategoryEnum deserialize(
          Serializers serializers, Object serialized,
          {FullType specifiedType = FullType.unspecified}) =>
      UpdateDocumentMetadataDtoCategoryEnum.valueOf(
          _fromWire[serialized] ?? (serialized is String ? serialized : ''));
}

class _$UpdateDocumentMetadataDto extends UpdateDocumentMetadataDto {
  @override
  final UpdateDocumentMetadataDtoCategoryEnum? category;
  @override
  final String? documentName;
  @override
  final String? description;

  factory _$UpdateDocumentMetadataDto(
          [void Function(UpdateDocumentMetadataDtoBuilder)? updates]) =>
      (new UpdateDocumentMetadataDtoBuilder()..update(updates))._build();

  _$UpdateDocumentMetadataDto._(
      {this.category, this.documentName, this.description})
      : super._();

  @override
  UpdateDocumentMetadataDto rebuild(
          void Function(UpdateDocumentMetadataDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  UpdateDocumentMetadataDtoBuilder toBuilder() =>
      new UpdateDocumentMetadataDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is UpdateDocumentMetadataDto &&
        category == other.category &&
        documentName == other.documentName &&
        description == other.description;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, category.hashCode);
    _$hash = $jc(_$hash, documentName.hashCode);
    _$hash = $jc(_$hash, description.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'UpdateDocumentMetadataDto')
          ..add('category', category)
          ..add('documentName', documentName)
          ..add('description', description))
        .toString();
  }
}

class UpdateDocumentMetadataDtoBuilder
    implements
        Builder<UpdateDocumentMetadataDto, UpdateDocumentMetadataDtoBuilder> {
  _$UpdateDocumentMetadataDto? _$v;

  UpdateDocumentMetadataDtoCategoryEnum? _category;
  UpdateDocumentMetadataDtoCategoryEnum? get category => _$this._category;
  set category(UpdateDocumentMetadataDtoCategoryEnum? category) =>
      _$this._category = category;

  String? _documentName;
  String? get documentName => _$this._documentName;
  set documentName(String? documentName) => _$this._documentName = documentName;

  String? _description;
  String? get description => _$this._description;
  set description(String? description) => _$this._description = description;

  UpdateDocumentMetadataDtoBuilder() {
    UpdateDocumentMetadataDto._defaults(this);
  }

  UpdateDocumentMetadataDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _category = $v.category;
      _documentName = $v.documentName;
      _description = $v.description;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(UpdateDocumentMetadataDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$UpdateDocumentMetadataDto;
  }

  @override
  void update(void Function(UpdateDocumentMetadataDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  UpdateDocumentMetadataDto build() => _build();

  _$UpdateDocumentMetadataDto _build() {
    final _$result = _$v ??
        new _$UpdateDocumentMetadataDto._(
            category: category,
            documentName: documentName,
            description: description);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
