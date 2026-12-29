import 'dart:typed_data';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hrms_mobile/core/network/api_client.dart';
import 'package:hrms_mobile/features/reimbursements/receipt_picker_service.dart';
import 'package:hrms_mobile/features/reimbursements/reimbursements_screen.dart';

class _MemStorage extends Fake implements FlutterSecureStorage {
  final Map<String, String> _m = {};
  @override
  Future<String?> read({required String key, IOSOptions? iOptions, AndroidOptions? aOptions, LinuxOptions? lOptions, WebOptions? webOptions, MacOsOptions? mOptions, WindowsOptions? wOptions}) async => _m[key];
  @override
  Future<void> write({required String key, required String? value, IOSOptions? iOptions, AndroidOptions? aOptions, LinuxOptions? lOptions, WebOptions? webOptions, MacOsOptions? mOptions, WindowsOptions? wOptions}) async {
    if (value == null) {
      _m.remove(key);
    } else {
      _m[key] = value;
    }
  }
}

class _FakeReceiptPickerService extends ReceiptPickerService {
  PickedReceipt? cameraResult;
  PickedReceipt? galleryResult;
  PickedReceipt? pdfResult;
  PickedReceipt? lostResult;
  Object? pdfError;

  @override
  Future<PickedReceipt?> pickFromCamera() async => cameraResult;

  @override
  Future<PickedReceipt?> pickFromGallery() async => galleryResult;

  @override
  Future<PickedReceipt?> pickPdf() async {
    if (pdfError != null) throw pdfError!;
    return pdfResult;
  }

  @override
  Future<PickedReceipt?> retrieveLostReceipt() async => lostResult;
}

PickedReceipt _sampleReceipt(String name, String extLabel, String mime) =>
    PickedReceipt(
      name: name,
      bytes: Uint8List.fromList([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
      sizeBytes: 8,
      mimeType: mime,
      extensionLabel: extLabel,
    );

Dio _makeReimbursementDio({
  bool failUpload = false,
  void Function(Map<String, dynamic> body)? onItemPosted,
  List<String>? postedPurposes,
}) {
  final dio = Dio(BaseOptions(baseUrl: 'http://localhost:3001'));
  dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) {
        if (options.path == '/api/v1/files' && options.method == 'POST') {
          final fd = options.data;
          if (fd is FormData) {
            final p = fd.fields.firstWhere((e) => e.key == 'purpose', orElse: () => const MapEntry('', '')).value;
            postedPurposes?.add(p);
          }
          if (failUpload) {
            handler.reject(
              DioException(
                requestOptions: options,
                response: Response(
                  requestOptions: options,
                  statusCode: 500,
                  data: {'message': 'Storage unavailable'},
                ),
              ),
            );
            return;
          }
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 201,
              data: {'id': 'file-uuid-123'},
            ),
          );
          return;
        }
        if (options.path == '/api/v1/reimbursements/rb1/items' && options.method == 'POST') {
          onItemPosted?.call((options.data as Map).cast<String, dynamic>());
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 201,
              data: {'id': 'item-1', 'duplicateBillFlag': false},
            ),
          );
          return;
        }
        if (options.path == '/api/v1/reimbursements/rb1' && options.method == 'GET') {
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 200,
              data: {
                'id': 'rb1',
                'claimNo': 'RB-202612-0001',
                'fromDate': '2026-12-01',
                'toDate': '2026-12-10',
                'totalOriginal': 0,
                'totalApproved': 0,
                'status': 'DRAFT',
                'items': <Map<String, dynamic>>[],
              },
            ),
          );
          return;
        }
        handler.resolve(
          Response<Map<String, dynamic>>(
            requestOptions: options,
            statusCode: 200,
            data: {
              'items': [
                {
                  'id': 'rb1',
                  'claimNo': 'RB-202612-0001',
                  'fromDate': '2026-12-01',
                  'toDate': '2026-12-10',
                  'totalOriginal': 0,
                  'status': 'DRAFT',
                  'hasDuplicateBill': false,
                },
              ],
            },
          ),
        );
      },
    ),
  );
  return dio;
}

void main() {
  group('validateReceiptMetadata', () {
    test('accepts JPG, JPEG, PNG and PDF up to 5 MB', () {
      expect(validateReceiptMetadata(filename: 'a.jpg', sizeBytes: 1024), 'image/jpeg');
      expect(validateReceiptMetadata(filename: 'b.JPEG', sizeBytes: 1024), 'image/jpeg');
      expect(validateReceiptMetadata(filename: 'c.png', sizeBytes: 5 * 1024 * 1024), 'image/png');
      expect(validateReceiptMetadata(filename: 'd.pdf', sizeBytes: 2048), 'application/pdf');
    });

    test('rejects unsupported extensions, empty files, and >5 MB files', () {
      expect(() => validateReceiptMetadata(filename: 'bad.txt', sizeBytes: 100), throwsA(isA<ReceiptValidationException>()));
      expect(() => validateReceiptMetadata(filename: 'noext', sizeBytes: 100), throwsA(isA<ReceiptValidationException>()));
      expect(() => validateReceiptMetadata(filename: 'empty.pdf', sizeBytes: 0), throwsA(isA<ReceiptValidationException>()));
      expect(() => validateReceiptMetadata(filename: 'big.png', sizeBytes: 5 * 1024 * 1024 + 1), throwsA(isA<ReceiptValidationException>()));
    });
  });

  testWidgets('recovers lost camera photo via retrieveLostData', (tester) async {
    final picker = _FakeReceiptPickerService()
      ..lostResult = _sampleReceipt('recovered.jpg', 'JPG', 'image/jpeg');
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          dioProvider.overrideWithValue(_makeReimbursementDio()),
          secureStorageProvider.overrideWithValue(_MemStorage()),
          receiptPickerServiceProvider.overrideWithValue(picker),
        ],
        child: const MaterialApp(home: Scaffold(body: ReimbursementsScreen())),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.textContaining('Recovered camera photo: recovered.jpg'), findsOneWidget);
  });

  testWidgets('camera/gallery/PDF selection, cancellation, remove, upload & item association work', (tester) async {
    final purposes = <String>[];
    Map<String, dynamic>? postedItem;
    final picker = _FakeReceiptPickerService()
      ..cameraResult = null // cancelled
      ..galleryResult = _sampleReceipt('taxi.png', 'PNG', 'image/png')
      ..pdfResult = _sampleReceipt('hotel.pdf', 'PDF', 'application/pdf');

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          dioProvider.overrideWithValue(
            _makeReimbursementDio(
              postedPurposes: purposes,
              onItemPosted: (b) => postedItem = b,
            ),
          ),
          secureStorageProvider.overrideWithValue(_MemStorage()),
          receiptPickerServiceProvider.overrideWithValue(picker),
        ],
        child: const MaterialApp(home: Scaffold(body: ReimbursementsScreen())),
      ),
    );
    await tester.pumpAndSettle();

    // Open draft claim detail sheet
    await tester.tap(find.text('RB-202612-0001'));
    await tester.pumpAndSettle();

    // Camera cancelled -> no attachment, no error
    await tester.tap(find.text('Take Photo'));
    await tester.pumpAndSettle();
    expect(find.text('Remove'), findsNothing);

    // Gallery selected then removed
    await tester.tap(find.text('Gallery'));
    await tester.pumpAndSettle();
    expect(find.textContaining('taxi.png'), findsOneWidget);
    await tester.tap(find.text('Remove'));
    await tester.pumpAndSettle();
    expect(find.textContaining('taxi.png'), findsNothing);

    // PDF selected -> fill item -> upload -> associates bill_file_id
    await tester.tap(find.text('Pick PDF'));
    await tester.pumpAndSettle();
    expect(find.textContaining('hotel.pdf'), findsOneWidget);

    await tester.enterText(find.widgetWithText(TextField, 'Description'), 'Hotel stay');
    await tester.enterText(find.widgetWithText(TextField, 'Amount (INR ₹)'), '250.50');
    await tester.ensureVisible(find.text('Upload Bill & Add Item'));
    await tester.tap(find.text('Upload Bill & Add Item'));
    await tester.pumpAndSettle();

    expect(purposes, ['REIMBURSEMENT_BILL']);
    expect(postedItem?['bill_file_id'], 'file-uuid-123');
    expect(postedItem?['original_amount'], 25050);
    expect(postedItem?['description'], 'Hotel stay');
    expect(find.text('Bill uploaded and item added.'), findsOneWidget);
  });

  testWidgets('displays validation and upload failure errors cleanly', (tester) async {
    final picker = _FakeReceiptPickerService()
      ..pdfError = const ReceiptValidationException('Only JPG, PNG, and PDF receipt files are allowed.')
      ..galleryResult = _sampleReceipt('ok.png', 'PNG', 'image/png');

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          dioProvider.overrideWithValue(_makeReimbursementDio(failUpload: true)),
          secureStorageProvider.overrideWithValue(_MemStorage()),
          receiptPickerServiceProvider.overrideWithValue(picker),
        ],
        child: const MaterialApp(home: Scaffold(body: ReimbursementsScreen())),
      ),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text('RB-202612-0001'));
    await tester.pumpAndSettle();

    // Unsupported PDF shows validation error
    await tester.tap(find.text('Pick PDF'));
    await tester.pumpAndSettle();
    expect(find.text('Only JPG, PNG, and PDF receipt files are allowed.'), findsOneWidget);

    // Valid gallery file + failing server upload shows friendly error
    await tester.tap(find.text('Gallery'));
    await tester.pumpAndSettle();
    await tester.enterText(find.widgetWithText(TextField, 'Description'), 'Lunch bill');
    await tester.enterText(find.widgetWithText(TextField, 'Amount (INR ₹)'), '100');
    await tester.ensureVisible(find.text('Upload Bill & Add Item'));
    await tester.tap(find.text('Upload Bill & Add Item'));
    await tester.pumpAndSettle();
    expect(find.text('Storage unavailable'), findsOneWidget);
  });
}
