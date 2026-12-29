import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';

// tests for CreatePayrollAdjustmentDto
void main() {
  final instance = CreatePayrollAdjustmentDtoBuilder();
  // TODO add properties to the builder and call build()

  group(CreatePayrollAdjustmentDto, () {
    // String userId
    test('to test the property `userId`', () async {
      // TODO
    });

    // Locked source run for post-lock carry-forward
    // String sourceRunId
    test('to test the property `sourceRunId`', () async {
      // TODO
    });

    // Target DRAFT run
    // String targetRunId
    test('to test the property `targetRunId`', () async {
      // TODO
    });

    // String kind
    test('to test the property `kind`', () async {
      // TODO
    });

    // Signed amount in paise (positive) for EARNING/DEDUCTION. Ignored/forbidden for PAID_DAYS.
    // num amount
    test('to test the property `amount`', () async {
      // TODO
    });

    // Signed day fraction (max 2 decimals, non-zero) required for PAID_DAYS
    // String paidDaysDelta
    test('to test the property `paidDaysDelta`', () async {
      // TODO
    });

    // String reason
    test('to test the property `reason`', () async {
      // TODO
    });

  });
}
