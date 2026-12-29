import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';

// tests for MarkPayrollPaidDto
void main() {
  final instance = MarkPayrollPaidDtoBuilder();
  // TODO add properties to the builder and call build()

  group(MarkPayrollPaidDto, () {
    // Optional subset of payroll_item IDs; omit to mark all eligible UNPAID items
    // BuiltList<String> itemIds
    test('to test the property `itemIds`', () async {
      // TODO
    });

    // String utr
    test('to test the property `utr`', () async {
      // TODO
    });

    // String paidAt
    test('to test the property `paidAt`', () async {
      // TODO
    });

  });
}
