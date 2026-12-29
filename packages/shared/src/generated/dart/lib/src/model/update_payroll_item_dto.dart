//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:hrms_api_client/src/model/deduction_item_dto.dart';
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'update_payroll_item_dto.g.dart';

/// UpdatePayrollItemDto
///
/// Properties:
/// * [pfPaise] - PF deduction in paise
/// * [esiPaise] - ESI deduction in paise
/// * [ptPaise] - PT deduction in paise
/// * [tdsPaise] - TDS deduction in paise
/// * [otherDeductions] 
/// * [reason] 
@BuiltValue()
abstract class UpdatePayrollItemDto implements Built<UpdatePayrollItemDto, UpdatePayrollItemDtoBuilder> {
  /// PF deduction in paise
  @BuiltValueField(wireName: r'pf_paise')
  num? get pfPaise;

  /// ESI deduction in paise
  @BuiltValueField(wireName: r'esi_paise')
  num? get esiPaise;

  /// PT deduction in paise
  @BuiltValueField(wireName: r'pt_paise')
  num? get ptPaise;

  /// TDS deduction in paise
  @BuiltValueField(wireName: r'tds_paise')
  num? get tdsPaise;

  @BuiltValueField(wireName: r'other_deductions')
  BuiltList<DeductionItemDto>? get otherDeductions;

  @BuiltValueField(wireName: r'reason')
  String get reason;

  UpdatePayrollItemDto._();

  factory UpdatePayrollItemDto([void updates(UpdatePayrollItemDtoBuilder b)]) = _$UpdatePayrollItemDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(UpdatePayrollItemDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<UpdatePayrollItemDto> get serializer => _$UpdatePayrollItemDtoSerializer();
}

class _$UpdatePayrollItemDtoSerializer implements PrimitiveSerializer<UpdatePayrollItemDto> {
  @override
  final Iterable<Type> types = const [UpdatePayrollItemDto, _$UpdatePayrollItemDto];

  @override
  final String wireName = r'UpdatePayrollItemDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    UpdatePayrollItemDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.pfPaise != null) {
      yield r'pf_paise';
      yield serializers.serialize(
        object.pfPaise,
        specifiedType: const FullType(num),
      );
    }
    if (object.esiPaise != null) {
      yield r'esi_paise';
      yield serializers.serialize(
        object.esiPaise,
        specifiedType: const FullType(num),
      );
    }
    if (object.ptPaise != null) {
      yield r'pt_paise';
      yield serializers.serialize(
        object.ptPaise,
        specifiedType: const FullType(num),
      );
    }
    if (object.tdsPaise != null) {
      yield r'tds_paise';
      yield serializers.serialize(
        object.tdsPaise,
        specifiedType: const FullType(num),
      );
    }
    if (object.otherDeductions != null) {
      yield r'other_deductions';
      yield serializers.serialize(
        object.otherDeductions,
        specifiedType: const FullType(BuiltList, [FullType(DeductionItemDto)]),
      );
    }
    yield r'reason';
    yield serializers.serialize(
      object.reason,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    UpdatePayrollItemDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required UpdatePayrollItemDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'pf_paise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.pfPaise = valueDes;
          break;
        case r'esi_paise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.esiPaise = valueDes;
          break;
        case r'pt_paise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.ptPaise = valueDes;
          break;
        case r'tds_paise':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(num),
          ) as num?;
          if (valueDes == null) continue;
          result.tdsPaise = valueDes;
          break;
        case r'other_deductions':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(BuiltList, [FullType(DeductionItemDto)]),
          ) as BuiltList<DeductionItemDto>?;
          if (valueDes == null) continue;
          result.otherDeductions.replace(valueDes);
          break;
        case r'reason':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.reason = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  UpdatePayrollItemDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = UpdatePayrollItemDtoBuilder();
    final serializedList = (serialized as Iterable<Object?>).toList();
    final unhandled = <Object?>[];
    _deserializeProperties(
      serializers,
      serialized,
      specifiedType: specifiedType,
      serializedList: serializedList,
      unhandled: unhandled,
      result: result,
    );
    return result.build();
  }
}


