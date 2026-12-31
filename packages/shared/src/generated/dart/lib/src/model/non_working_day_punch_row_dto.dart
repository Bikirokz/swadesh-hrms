//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'non_working_day_punch_row_dto.g.dart';

/// NonWorkingDayPunchRowDto
///
/// Properties:
/// * [date] 
/// * [employeeCode] 
/// * [employeeName] 
/// * [departmentName] 
/// * [classification] 
/// * [checkInAt] 
/// * [checkOutAt] 
/// * [workedMinutes] 
/// * [source_] 
@BuiltValue()
abstract class NonWorkingDayPunchRowDto implements Built<NonWorkingDayPunchRowDto, NonWorkingDayPunchRowDtoBuilder> {
  @BuiltValueField(wireName: r'date')
  String get date;

  @BuiltValueField(wireName: r'employeeCode')
  String get employeeCode;

  @BuiltValueField(wireName: r'employeeName')
  String get employeeName;

  @BuiltValueField(wireName: r'departmentName')
  String get departmentName;

  @BuiltValueField(wireName: r'classification')
  NonWorkingDayPunchRowDtoClassificationEnum get classification;
  // enum classificationEnum {  PRESENT,  HALF_DAY,  ABSENT,  LEAVE,  WEEKOFF,  HOLIDAY,  };

  @BuiltValueField(wireName: r'checkInAt')
  String get checkInAt;

  @BuiltValueField(wireName: r'checkOutAt')
  String get checkOutAt;

  @BuiltValueField(wireName: r'workedMinutes')
  num get workedMinutes;

  @BuiltValueField(wireName: r'source')
  NonWorkingDayPunchRowDtoSource_Enum get source_;
  // enum source_Enum {  APP,  WEB,  ADMIN_CORRECTION,  };

  NonWorkingDayPunchRowDto._();

  factory NonWorkingDayPunchRowDto([void updates(NonWorkingDayPunchRowDtoBuilder b)]) = _$NonWorkingDayPunchRowDto;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(NonWorkingDayPunchRowDtoBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<NonWorkingDayPunchRowDto> get serializer => _$NonWorkingDayPunchRowDtoSerializer();
}

class _$NonWorkingDayPunchRowDtoSerializer implements PrimitiveSerializer<NonWorkingDayPunchRowDto> {
  @override
  final Iterable<Type> types = const [NonWorkingDayPunchRowDto, _$NonWorkingDayPunchRowDto];

  @override
  final String wireName = r'NonWorkingDayPunchRowDto';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    NonWorkingDayPunchRowDto object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'date';
    yield serializers.serialize(
      object.date,
      specifiedType: const FullType(String),
    );
    yield r'employeeCode';
    yield serializers.serialize(
      object.employeeCode,
      specifiedType: const FullType(String),
    );
    yield r'employeeName';
    yield serializers.serialize(
      object.employeeName,
      specifiedType: const FullType(String),
    );
    yield r'departmentName';
    yield serializers.serialize(
      object.departmentName,
      specifiedType: const FullType(String),
    );
    yield r'classification';
    yield serializers.serialize(
      object.classification,
      specifiedType: const FullType(NonWorkingDayPunchRowDtoClassificationEnum),
    );
    yield r'checkInAt';
    yield serializers.serialize(
      object.checkInAt,
      specifiedType: const FullType(String),
    );
    yield r'checkOutAt';
    yield serializers.serialize(
      object.checkOutAt,
      specifiedType: const FullType(String),
    );
    yield r'workedMinutes';
    yield serializers.serialize(
      object.workedMinutes,
      specifiedType: const FullType(num),
    );
    yield r'source';
    yield serializers.serialize(
      object.source_,
      specifiedType: const FullType(NonWorkingDayPunchRowDtoSource_Enum),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    NonWorkingDayPunchRowDto object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required NonWorkingDayPunchRowDtoBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'date':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.date = valueDes;
          break;
        case r'employeeCode':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.employeeCode = valueDes;
          break;
        case r'employeeName':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.employeeName = valueDes;
          break;
        case r'departmentName':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.departmentName = valueDes;
          break;
        case r'classification':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(NonWorkingDayPunchRowDtoClassificationEnum),
          ) as NonWorkingDayPunchRowDtoClassificationEnum;
          result.classification = valueDes;
          break;
        case r'checkInAt':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.checkInAt = valueDes;
          break;
        case r'checkOutAt':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.checkOutAt = valueDes;
          break;
        case r'workedMinutes':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.workedMinutes = valueDes;
          break;
        case r'source':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(NonWorkingDayPunchRowDtoSource_Enum),
          ) as NonWorkingDayPunchRowDtoSource_Enum;
          result.source_ = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  NonWorkingDayPunchRowDto deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = NonWorkingDayPunchRowDtoBuilder();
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


class NonWorkingDayPunchRowDtoClassificationEnum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'PRESENT')
  static const NonWorkingDayPunchRowDtoClassificationEnum PRESENT = _$nonWorkingDayPunchRowDtoClassificationEnum_PRESENT;
  @BuiltValueEnumConst(wireName: r'HALF_DAY')
  static const NonWorkingDayPunchRowDtoClassificationEnum HALF_DAY = _$nonWorkingDayPunchRowDtoClassificationEnum_HALF_DAY;
  @BuiltValueEnumConst(wireName: r'ABSENT')
  static const NonWorkingDayPunchRowDtoClassificationEnum ABSENT = _$nonWorkingDayPunchRowDtoClassificationEnum_ABSENT;
  @BuiltValueEnumConst(wireName: r'LEAVE')
  static const NonWorkingDayPunchRowDtoClassificationEnum LEAVE = _$nonWorkingDayPunchRowDtoClassificationEnum_LEAVE;
  @BuiltValueEnumConst(wireName: r'WEEKOFF')
  static const NonWorkingDayPunchRowDtoClassificationEnum WEEKOFF = _$nonWorkingDayPunchRowDtoClassificationEnum_WEEKOFF;
  @BuiltValueEnumConst(wireName: r'HOLIDAY')
  static const NonWorkingDayPunchRowDtoClassificationEnum HOLIDAY = _$nonWorkingDayPunchRowDtoClassificationEnum_HOLIDAY;

  static Serializer<NonWorkingDayPunchRowDtoClassificationEnum> get serializer => _$nonWorkingDayPunchRowDtoClassificationEnumSerializer;

  const NonWorkingDayPunchRowDtoClassificationEnum._(String name): super(name);

  static BuiltSet<NonWorkingDayPunchRowDtoClassificationEnum> get values => _$nonWorkingDayPunchRowDtoClassificationEnumValues;
  static NonWorkingDayPunchRowDtoClassificationEnum valueOf(String name) => _$nonWorkingDayPunchRowDtoClassificationEnumValueOf(name);
}

class NonWorkingDayPunchRowDtoSource_Enum extends EnumClass {

  @BuiltValueEnumConst(wireName: r'APP')
  static const NonWorkingDayPunchRowDtoSource_Enum APP = _$nonWorkingDayPunchRowDtoSourceEnum_APP;
  @BuiltValueEnumConst(wireName: r'WEB')
  static const NonWorkingDayPunchRowDtoSource_Enum WEB = _$nonWorkingDayPunchRowDtoSourceEnum_WEB;
  @BuiltValueEnumConst(wireName: r'ADMIN_CORRECTION')
  static const NonWorkingDayPunchRowDtoSource_Enum ADMIN_CORRECTION = _$nonWorkingDayPunchRowDtoSourceEnum_ADMIN_CORRECTION;

  static Serializer<NonWorkingDayPunchRowDtoSource_Enum> get serializer => _$nonWorkingDayPunchRowDtoSourceEnumSerializer;

  const NonWorkingDayPunchRowDtoSource_Enum._(String name): super(name);

  static BuiltSet<NonWorkingDayPunchRowDtoSource_Enum> get values => _$nonWorkingDayPunchRowDtoSourceEnumValues;
  static NonWorkingDayPunchRowDtoSource_Enum valueOf(String name) => _$nonWorkingDayPunchRowDtoSourceEnumValueOf(name);
}

