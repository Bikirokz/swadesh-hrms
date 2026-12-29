// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_emergency_contact_dto.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$UpdateEmergencyContactDto extends UpdateEmergencyContactDto {
  @override
  final String? emergencyContactName;
  @override
  final String? emergencyContactPhone;
  @override
  final String? emergencyContactRelation;

  factory _$UpdateEmergencyContactDto(
          [void Function(UpdateEmergencyContactDtoBuilder)? updates]) =>
      (new UpdateEmergencyContactDtoBuilder()..update(updates))._build();

  _$UpdateEmergencyContactDto._(
      {this.emergencyContactName,
      this.emergencyContactPhone,
      this.emergencyContactRelation})
      : super._();

  @override
  UpdateEmergencyContactDto rebuild(
          void Function(UpdateEmergencyContactDtoBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  UpdateEmergencyContactDtoBuilder toBuilder() =>
      new UpdateEmergencyContactDtoBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is UpdateEmergencyContactDto &&
        emergencyContactName == other.emergencyContactName &&
        emergencyContactPhone == other.emergencyContactPhone &&
        emergencyContactRelation == other.emergencyContactRelation;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, emergencyContactName.hashCode);
    _$hash = $jc(_$hash, emergencyContactPhone.hashCode);
    _$hash = $jc(_$hash, emergencyContactRelation.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'UpdateEmergencyContactDto')
          ..add('emergencyContactName', emergencyContactName)
          ..add('emergencyContactPhone', emergencyContactPhone)
          ..add('emergencyContactRelation', emergencyContactRelation))
        .toString();
  }
}

class UpdateEmergencyContactDtoBuilder
    implements
        Builder<UpdateEmergencyContactDto, UpdateEmergencyContactDtoBuilder> {
  _$UpdateEmergencyContactDto? _$v;

  String? _emergencyContactName;
  String? get emergencyContactName => _$this._emergencyContactName;
  set emergencyContactName(String? emergencyContactName) =>
      _$this._emergencyContactName = emergencyContactName;

  String? _emergencyContactPhone;
  String? get emergencyContactPhone => _$this._emergencyContactPhone;
  set emergencyContactPhone(String? emergencyContactPhone) =>
      _$this._emergencyContactPhone = emergencyContactPhone;

  String? _emergencyContactRelation;
  String? get emergencyContactRelation => _$this._emergencyContactRelation;
  set emergencyContactRelation(String? emergencyContactRelation) =>
      _$this._emergencyContactRelation = emergencyContactRelation;

  UpdateEmergencyContactDtoBuilder() {
    UpdateEmergencyContactDto._defaults(this);
  }

  UpdateEmergencyContactDtoBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _emergencyContactName = $v.emergencyContactName;
      _emergencyContactPhone = $v.emergencyContactPhone;
      _emergencyContactRelation = $v.emergencyContactRelation;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(UpdateEmergencyContactDto other) {
    ArgumentError.checkNotNull(other, 'other');
    _$v = other as _$UpdateEmergencyContactDto;
  }

  @override
  void update(void Function(UpdateEmergencyContactDtoBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  UpdateEmergencyContactDto build() => _build();

  _$UpdateEmergencyContactDto _build() {
    final _$result = _$v ??
        new _$UpdateEmergencyContactDto._(
            emergencyContactName: emergencyContactName,
            emergencyContactPhone: emergencyContactPhone,
            emergencyContactRelation: emergencyContactRelation);
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
