//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'refresh_dto.g.dart';

/// RefreshDto
///
/// Properties:
/// * [refreshToken] - Required for mobile clients when refresh cookie is not used
/// * [client] 
@BuiltValue()
abstract class RefreshDto implements Built<RefreshDto, RefreshDtoBuilder> {
  /// Required for mobile clients when refresh cookie is not used
  @BuiltValueField(wireName: r'refresh_token')
  String? get refreshToken;

  @BuiltValueField(wireName: r'client')
  RefreshDtoClientEnum? get client;
  // enum clientEnum {  web,  mobile,  };

  RefreshDto._();

  factory RefreshDto([void updates(RefreshDtoBuilder b)]) = _$RefreshDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(RefreshDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<RefreshDto> get serializer => _$RefreshDtoSerializer();
}

class _$RefreshDtoSerializer implements PrimitiveSerializer<RefreshDto> {
  @override
  final Iterable<Type> types = const [RefreshDto, _$RefreshDto];

  @override
  final String wireName = r'RefreshDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    RefreshDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.refreshToken != null) {
      yield r'refresh_token';
      yield serializers.serialize(
        object.refreshToken,
        specifiedType: const FullType(String),
      );
    }
    if (object.client != null) {
      yield r'client';
      yield serializers.serialize(
        object.client,
        specifiedType: const FullType(RefreshDtoClientEnum),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    RefreshDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required RefreshDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'refresh_token':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.refreshToken = valueDes;
          break;
        case r'client':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(RefreshDtoClientEnum),
          ) as RefreshDtoClientEnum?;
          if (valueDes == null) continue;
          result.client = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  RefreshDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = RefreshDtoBuilder();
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


class RefreshDtoClientEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'web')
  static const RefreshDtoClientEnum web = _$refreshDtoClientEnum_web;
  @BuiltValueEnumConst(wireName: r'mobile')
  static const RefreshDtoClientEnum mobile = _$refreshDtoClientEnum_mobile;

  static Serializer<RefreshDtoClientEnum> get serializer => _$refreshDtoClientEnumSerializer;

  const RefreshDtoClientEnum._(String name): super(name);

  static BuiltSet<RefreshDtoClientEnum> get values => _$refreshDtoClientEnumValues;
  static RefreshDtoClientEnum valueOf(String name) => _$refreshDtoClientEnumValueOf(name);
}

