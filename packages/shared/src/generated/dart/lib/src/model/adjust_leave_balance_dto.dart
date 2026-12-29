//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'adjust_leave_balance_dto.g.dart';

/// AdjustLeaveBalanceDto
///
/// Properties:
/// * [userId] 
/// * [leaveTypeId] 
/// * [year] 
/// * [delta] 
/// * [reason] 
@BuiltValue()
abstract class AdjustLeaveBalanceDto implements Built<AdjustLeaveBalanceDto, AdjustLeaveBalanceDtoBuilder> {
  @BuiltValueField(wireName: r'user_id')
  String get userId;

  @BuiltValueField(wireName: r'leave_type_id')
  String get leaveTypeId;

  @BuiltValueField(wireName: r'year')
  num get year;

  @BuiltValueField(wireName: r'delta')
  num get delta;

  @BuiltValueField(wireName: r'reason')
  String get reason;

  AdjustLeaveBalanceDto._();

  factory AdjustLeaveBalanceDto([void updates(AdjustLeaveBalanceDtoBuilder b)]) = _$AdjustLeaveBalanceDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(AdjustLeaveBalanceDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<AdjustLeaveBalanceDto> get serializer => _$AdjustLeaveBalanceDtoSerializer();
}

class _$AdjustLeaveBalanceDtoSerializer implements PrimitiveSerializer<AdjustLeaveBalanceDto> {
  @override
  final Iterable<Type> types = const [AdjustLeaveBalanceDto, _$AdjustLeaveBalanceDto];

  @override
  final String wireName = r'AdjustLeaveBalanceDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    AdjustLeaveBalanceDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'user_id';
    yield serializers.serialize(
      object.userId,
      specifiedType: const FullType(String),
    );
    yield r'leave_type_id';
    yield serializers.serialize(
      object.leaveTypeId,
      specifiedType: const FullType(String),
    );
    yield r'year';
    yield serializers.serialize(
      object.year,
      specifiedType: const FullType(num),
    );
    yield r'delta';
    yield serializers.serialize(
      object.delta,
      specifiedType: const FullType(num),
    );
    yield r'reason';
    yield serializers.serialize(
      object.reason,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    AdjustLeaveBalanceDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required AdjustLeaveBalanceDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'user_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.userId = valueDes;
          break;
        case r'leave_type_id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.leaveTypeId = valueDes;
          break;
        case r'year':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.year = valueDes;
          break;
        case r'delta':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.delta = valueDes;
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
  AdjustLeaveBalanceDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = AdjustLeaveBalanceDtoBuilder();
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


