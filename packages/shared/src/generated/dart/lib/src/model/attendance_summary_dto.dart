//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'attendance_summary_dto.g.dart';

/// AttendanceSummaryDto
///
/// Properties:
/// * [month] 
/// * [asOf] 
/// * [present] 
/// * [halfDay] 
/// * [absent] 
/// * [leave] 
/// * [weekoff] 
/// * [holiday] 
/// * [missedCheckOut] 
/// * [workedOnNonWorkingDay] 
/// * [totalWorkedMinutes] 
/// * [totalWorkedHours] 
/// * [attendancePct] 
@BuiltValue()
abstract class AttendanceSummaryDto implements Built<AttendanceSummaryDto, AttendanceSummaryDtoBuilder> {
  @BuiltValueField(wireName: r'month')
  String get month;

  @BuiltValueField(wireName: r'asOf')
  String get asOf;

  @BuiltValueField(wireName: r'present')
  num get present;

  @BuiltValueField(wireName: r'halfDay')
  num get halfDay;

  @BuiltValueField(wireName: r'absent')
  num get absent;

  @BuiltValueField(wireName: r'leave')
  num get leave;

  @BuiltValueField(wireName: r'weekoff')
  num get weekoff;

  @BuiltValueField(wireName: r'holiday')
  num get holiday;

  @BuiltValueField(wireName: r'missedCheckOut')
  num get missedCheckOut;

  @BuiltValueField(wireName: r'workedOnNonWorkingDay')
  num get workedOnNonWorkingDay;

  @BuiltValueField(wireName: r'totalWorkedMinutes')
  num get totalWorkedMinutes;

  @BuiltValueField(wireName: r'totalWorkedHours')
  num get totalWorkedHours;

  @BuiltValueField(wireName: r'attendancePct')
  num get attendancePct;

  AttendanceSummaryDto._();

  factory AttendanceSummaryDto([void updates(AttendanceSummaryDtoBuilder b)]) = _$AttendanceSummaryDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(AttendanceSummaryDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<AttendanceSummaryDto> get serializer => _$AttendanceSummaryDtoSerializer();
}

class _$AttendanceSummaryDtoSerializer implements PrimitiveSerializer<AttendanceSummaryDto> {
  @override
  final Iterable<Type> types = const [AttendanceSummaryDto, _$AttendanceSummaryDto];

  @override
  final String wireName = r'AttendanceSummaryDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    AttendanceSummaryDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'month';
    yield serializers.serialize(
      object.month,
      specifiedType: const FullType(String),
    );
    yield r'asOf';
    yield serializers.serialize(
      object.asOf,
      specifiedType: const FullType(String),
    );
    yield r'present';
    yield serializers.serialize(
      object.present,
      specifiedType: const FullType(num),
    );
    yield r'halfDay';
    yield serializers.serialize(
      object.halfDay,
      specifiedType: const FullType(num),
    );
    yield r'absent';
    yield serializers.serialize(
      object.absent,
      specifiedType: const FullType(num),
    );
    yield r'leave';
    yield serializers.serialize(
      object.leave,
      specifiedType: const FullType(num),
    );
    yield r'weekoff';
    yield serializers.serialize(
      object.weekoff,
      specifiedType: const FullType(num),
    );
    yield r'holiday';
    yield serializers.serialize(
      object.holiday,
      specifiedType: const FullType(num),
    );
    yield r'missedCheckOut';
    yield serializers.serialize(
      object.missedCheckOut,
      specifiedType: const FullType(num),
    );
    yield r'workedOnNonWorkingDay';
    yield serializers.serialize(
      object.workedOnNonWorkingDay,
      specifiedType: const FullType(num),
    );
    yield r'totalWorkedMinutes';
    yield serializers.serialize(
      object.totalWorkedMinutes,
      specifiedType: const FullType(num),
    );
    yield r'totalWorkedHours';
    yield serializers.serialize(
      object.totalWorkedHours,
      specifiedType: const FullType(num),
    );
    yield r'attendancePct';
    yield serializers.serialize(
      object.attendancePct,
      specifiedType: const FullType(num),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    AttendanceSummaryDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required AttendanceSummaryDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'month':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.month = valueDes;
          break;
        case r'asOf':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.asOf = valueDes;
          break;
        case r'present':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.present = valueDes;
          break;
        case r'halfDay':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.halfDay = valueDes;
          break;
        case r'absent':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.absent = valueDes;
          break;
        case r'leave':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.leave = valueDes;
          break;
        case r'weekoff':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.weekoff = valueDes;
          break;
        case r'holiday':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.holiday = valueDes;
          break;
        case r'missedCheckOut':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.missedCheckOut = valueDes;
          break;
        case r'workedOnNonWorkingDay':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.workedOnNonWorkingDay = valueDes;
          break;
        case r'totalWorkedMinutes':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.totalWorkedMinutes = valueDes;
          break;
        case r'totalWorkedHours':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.totalWorkedHours = valueDes;
          break;
        case r'attendancePct':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.attendancePct = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  AttendanceSummaryDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = AttendanceSummaryDtoBuilder();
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


