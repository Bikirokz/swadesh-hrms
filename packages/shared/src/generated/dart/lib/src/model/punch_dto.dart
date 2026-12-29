//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'punch_dto.g.dart';

/// PunchDto
///
/// Properties:
/// * [lat] 
/// * [lng] 
/// * [accuracyM] 
/// * [capturedAt] 
/// * [deviceId] 
/// * [isMock] 
/// * [source_] 
/// * [playIntegrityToken] 
@BuiltValue()
abstract class PunchDto implements Built<PunchDto, PunchDtoBuilder> {
  @BuiltValueField(wireName: r'lat')
  num get lat;

  @BuiltValueField(wireName: r'lng')
  num get lng;

  @BuiltValueField(wireName: r'accuracy_m')
  num get accuracyM;

  @BuiltValueField(wireName: r'captured_at')
  String get capturedAt;

  @BuiltValueField(wireName: r'device_id')
  String? get deviceId;

  @BuiltValueField(wireName: r'is_mock')
  bool get isMock;

  @BuiltValueField(wireName: r'source')
  PunchDtoSource_Enum? get source_;
  // enum source_Enum {  APP,  WEB,  };

  @BuiltValueField(wireName: r'play_integrity_token')
  String? get playIntegrityToken;

  PunchDto._();

  factory PunchDto([void updates(PunchDtoBuilder b)]) = _$PunchDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(PunchDtoBuilder b) => b
      ..source_ = PunchDtoSource_Enum.valueOf('APP');

  @BuiltValueSerializer(custom: true)
  static Serializer<PunchDto> get serializer => _$PunchDtoSerializer();
}

class _$PunchDtoSerializer implements PrimitiveSerializer<PunchDto> {
  @override
  final Iterable<Type> types = const [PunchDto, _$PunchDto];

  @override
  final String wireName = r'PunchDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    PunchDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'lat';
    yield serializers.serialize(
      object.lat,
      specifiedType: const FullType(num),
    );
    yield r'lng';
    yield serializers.serialize(
      object.lng,
      specifiedType: const FullType(num),
    );
    yield r'accuracy_m';
    yield serializers.serialize(
      object.accuracyM,
      specifiedType: const FullType(num),
    );
    yield r'captured_at';
    yield serializers.serialize(
      object.capturedAt,
      specifiedType: const FullType(String),
    );
    if (object.deviceId != null) {
      yield r'device_id';
      yield serializers.serialize(
        object.deviceId,
        specifiedType: const FullType(String),
      );
    }
    yield r'is_mock';
    yield serializers.serialize(
      object.isMock,
      specifiedType: const FullType(bool),
    );
    if (object.source_ != null) {
      yield r'source';
      yield serializers.serialize(
        object.source_,
        specifiedType: const FullType(PunchDtoSource_Enum),
      );
    }
    if (object.playIntegrityToken != null) {
      yield r'play_integrity_token';
      yield serializers.serialize(
        object.playIntegrityToken,
        specifiedType: const FullType(String),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    PunchDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required PunchDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'lat':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.lat = valueDes;
          break;
        case r'lng':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.lng = valueDes;
          break;
        case r'accuracy_m':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.accuracyM = valueDes;
          break;
        case r'captured_at':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.capturedAt = valueDes;
          break;
        case r'device_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.deviceId = valueDes;
          break;
        case r'is_mock':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(bool),
          ) as bool;
          result.isMock = valueDes;
          break;
        case r'source':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(PunchDtoSource_Enum),
          ) as PunchDtoSource_Enum?;
          if (valueDes == null) continue;
          result.source_ = valueDes;
          break;
        case r'play_integrity_token':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.playIntegrityToken = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  PunchDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = PunchDtoBuilder();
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


class PunchDtoSource_Enum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'APP')
  static const PunchDtoSource_Enum APP = _$punchDtoSourceEnum_APP;
  @BuiltValueEnumConst(wireName: r'WEB')
  static const PunchDtoSource_Enum WEB = _$punchDtoSourceEnum_WEB;

  static Serializer<PunchDtoSource_Enum> get serializer => _$punchDtoSourceEnumSerializer;

  const PunchDtoSource_Enum._(String name): super(name);

  static BuiltSet<PunchDtoSource_Enum> get values => _$punchDtoSourceEnumValues;
  static PunchDtoSource_Enum valueOf(String name) => _$punchDtoSourceEnumValueOf(name);
}

