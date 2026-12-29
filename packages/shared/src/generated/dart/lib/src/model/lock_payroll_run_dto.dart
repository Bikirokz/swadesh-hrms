//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'lock_payroll_run_dto.g.dart';

/// LockPayrollRunDto
///
/// Properties:
/// * [lockOverrideReason] 
@BuiltValue()
abstract class LockPayrollRunDto implements Built<LockPayrollRunDto, LockPayrollRunDtoBuilder> {
  @BuiltValueField(wireName: r'lock_override_reason')
  String? get lockOverrideReason;

  LockPayrollRunDto._();

  factory LockPayrollRunDto([void updates(LockPayrollRunDtoBuilder b)]) = _$LockPayrollRunDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(LockPayrollRunDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<LockPayrollRunDto> get serializer => _$LockPayrollRunDtoSerializer();
}

class _$LockPayrollRunDtoSerializer implements PrimitiveSerializer<LockPayrollRunDto> {
  @override
  final Iterable<Type> types = const [LockPayrollRunDto, _$LockPayrollRunDto];

  @override
  final String wireName = r'LockPayrollRunDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    LockPayrollRunDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.lockOverrideReason != null) {
      yield r'lock_override_reason';
      yield serializers.serialize(
        object.lockOverrideReason,
        specifiedType: const FullType(String),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    LockPayrollRunDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required LockPayrollRunDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'lock_override_reason':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.lockOverrideReason = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  LockPayrollRunDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = LockPayrollRunDtoBuilder();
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


