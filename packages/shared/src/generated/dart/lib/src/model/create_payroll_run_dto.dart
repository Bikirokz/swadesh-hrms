//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'create_payroll_run_dto.g.dart';

/// CreatePayrollRunDto
///
/// Properties:
/// * [month] 
/// * [year] 
@BuiltValue()
abstract class CreatePayrollRunDto implements Built<CreatePayrollRunDto, CreatePayrollRunDtoBuilder> {
  @BuiltValueField(wireName: r'month')
  num get month;

  @BuiltValueField(wireName: r'year')
  num get year;

  CreatePayrollRunDto._();

  factory CreatePayrollRunDto([void updates(CreatePayrollRunDtoBuilder b)]) = _$CreatePayrollRunDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CreatePayrollRunDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<CreatePayrollRunDto> get serializer => _$CreatePayrollRunDtoSerializer();
}

class _$CreatePayrollRunDtoSerializer implements PrimitiveSerializer<CreatePayrollRunDto> {
  @override
  final Iterable<Type> types = const [CreatePayrollRunDto, _$CreatePayrollRunDto];

  @override
  final String wireName = r'CreatePayrollRunDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CreatePayrollRunDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'month';
    yield serializers.serialize(
      object.month,
      specifiedType: const FullType(num),
    );
    yield r'year';
    yield serializers.serialize(
      object.year,
      specifiedType: const FullType(num),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    CreatePayrollRunDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CreatePayrollRunDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'month':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.month = valueDes;
          break;
        case r'year':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.year = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  CreatePayrollRunDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CreatePayrollRunDtoBuilder();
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


