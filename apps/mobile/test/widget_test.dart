import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hrms_mobile/core/auth/auth_state.dart';
import 'package:hrms_mobile/core/location/location_service.dart';
import 'package:hrms_mobile/core/network/api_client.dart';
import 'package:hrms_mobile/core/widgets/common_widgets.dart';
import 'package:hrms_mobile/features/approvals/approvals_screen.dart';
import 'package:hrms_mobile/features/attendance/attendance_screen.dart';
import 'package:hrms_mobile/features/auth/location_consent_screen.dart';
import 'package:hrms_mobile/features/corrections/corrections_screen.dart';
import 'package:hrms_mobile/features/home/main_shell.dart';
import 'package:hrms_mobile/features/leave/leave_screen.dart';
import 'package:hrms_mobile/features/payslips/payslips_screen.dart';
import 'package:hrms_mobile/features/reimbursements/reimbursements_screen.dart';
import 'package:hrms_mobile/features/weekoff/weekoff_screen.dart';
import 'package:hrms_mobile/main.dart';

class _InMemorySecureStorage extends Fake implements FlutterSecureStorage {
  final Map<String, String> _data = {};

  @override
  Future<String?> read({
    required String key,
    IOSOptions? iOptions,
    AndroidOptions? aOptions,
    LinuxOptions? lOptions,
    WebOptions? webOptions,
    MacOsOptions? mOptions,
    WindowsOptions? wOptions,
  }) async =>
      _data[key];

  @override
  Future<void> write({
    required String key,
    required String? value,
    IOSOptions? iOptions,
    AndroidOptions? aOptions,
    LinuxOptions? lOptions,
    WebOptions? webOptions,
    MacOsOptions? mOptions,
    WindowsOptions? wOptions,
  }) async {
    if (value == null) {
      _data.remove(key);
    } else {
      _data[key] = value;
    }
  }

  @override
  Future<void> delete({
    required String key,
    IOSOptions? iOptions,
    AndroidOptions? aOptions,
    LinuxOptions? lOptions,
    WebOptions? webOptions,
    MacOsOptions? mOptions,
    WindowsOptions? wOptions,
  }) async {
    _data.remove(key);
  }
}

class _FakeLocationService extends LocationService {
  @override
  Future<LocationReadiness> checkReadiness({bool requestPermission = false}) async {
    return LocationReadiness.serviceDisabled;
  }
}

class _FakeAuthController extends AuthController {
  _FakeAuthController(AuthState initial)
      : super(Dio(), _InMemorySecureStorage()) {
    state = initial;
  }

  @override
  Future<void> bootstrap() async {}
}

Dio _makeMockDio() {
  final mockDio = Dio(BaseOptions(baseUrl: 'http://localhost:3001'));
  mockDio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) {
        if (options.path.contains('/attendance/today')) {
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 200,
              data: <String, dynamic>{
                'date': '2026-12-22',
                'webAttendanceAllowed': true,
                'consentRequired': false,
                'maxAccuracyM': 50,
                'allowedLocations': <Map<String, dynamic>>[],
                'record': null,
              },
            ),
          );
          return;
        }
        if (options.path.contains('/attendance/summary')) {
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 200,
              data: <String, dynamic>{
                'month': '2026-12',
                'asOf': '2026-12-21',
                'present': 14,
                'halfDay': 1,
                'absent': 1,
                'leave': 1,
                'weekoff': 3,
                'holiday': 1,
                'totalWorkedHours': 118.5,
                'attendancePct': 90.63,
              },
            ),
          );
          return;
        }
        if (options.path.contains('/leave/balance')) {
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 200,
              data: <String, dynamic>{
                'items': <Map<String, dynamic>>[
                  <String, dynamic>{
                    'leaveTypeId': 'lt1',
                    'code': 'CL',
                    'name': 'Casual Leave',
                    'available': 8,
                    'used': 2,
                    'pending': 1,
                  },
                ],
              },
            ),
          );
          return;
        }
        if (options.path.contains('/leave/requests')) {
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 200,
              data: <String, dynamic>{
                'items': <Map<String, dynamic>>[
                  <String, dynamic>{
                    'id': 'lr1',
                    'leaveType': <String, dynamic>{'code': 'CL', 'name': 'Casual Leave'},
                    'fromDate': '2026-12-30',
                    'toDate': '2026-12-31',
                    'days': 2,
                    'status': 'PENDING_MANAGER',
                    'pendingLabel': 'Pending Manager (Rohan)',
                    'ageing': <String, dynamic>{'ageingBand': 'AGEING', 'pendingAgeHours': 50},
                  },
                ],
              },
            ),
          );
          return;
        }
        if (options.path.contains('/approvals/pending')) {
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 200,
              data: <String, dynamic>{
                'items': <Map<String, dynamic>>[
                  <String, dynamic>{
                    'id': 'ap1',
                    'entityType': 'LEAVE',
                    'requester': <String, dynamic>{'name': 'Asha', 'employeeCode': 'EMP001'},
                    'ageingBand': 'OVERDUE',
                    'pendingAgeHours': 125,
                    'currentApprover': <String, dynamic>{'label': 'Pending Manager (Rohan)'},
                  },
                ],
              },
            ),
          );
          return;
        }
        if (options.path.contains('/attendance/corrections')) {
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 200,
              data: <String, dynamic>{
                'items': <Map<String, dynamic>>[
                  <String, dynamic>{
                    'id': 'c1',
                    'date': '2026-12-20',
                    'reason': 'Client visit GPS issue',
                    'status': 'PENDING_MANAGER',
                    'ageing': <String, dynamic>{'ageingBand': 'NORMAL', 'pendingAgeHours': 12},
                  },
                ],
              },
            ),
          );
          return;
        }
        if (options.path.contains('/weekoff/context')) {
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 200,
              data: <String, dynamic>{
                'baselineDay': 'SUNDAY',
                'minNoticeDays': 1,
                'weekStartDate': '2026-12-21',
                'weekEndDate': '2026-12-27',
                'replacesDate': '2026-12-27',
                'days': <Map<String, dynamic>>[
                  <String, dynamic>{'date': '2026-12-26', 'eligible': true},
                ],
              },
            ),
          );
          return;
        }
        if (options.path.contains('/weekoff/requests')) {
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 200,
              data: <String, dynamic>{
                'items': <Map<String, dynamic>>[
                  <String, dynamic>{
                    'id': 'w1',
                    'replacesDate': '2026-12-27',
                    'weekoffDate': '2026-12-26',
                    'reason': 'Weekend travel',
                    'status': 'PENDING_HR',
                    'pendingLabel': 'Pending with HR',
                    'ageing': <String, dynamic>{'ageingBand': 'NORMAL', 'pendingAgeHours': 4},
                  },
                ],
              },
            ),
          );
          return;
        }
        if (options.path.contains('/payslips')) {
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 200,
              data: <String, dynamic>{
                'items': <Map<String, dynamic>>[
                  <String, dynamic>{
                    'id': 'ps1',
                    'payslipNo': 'PS-202604-EMP001',
                    'periodLabel': 'Apr-2026',
                    'paidDays': '14.00',
                    'lopDays': '1.00',
                    'netPayPaise': 2033333,
                    'paymentStatus': 'PAID',
                    'publishedAt': '2026-04-30T00:00:00.000Z',
                  },
                ],
              },
            ),
          );
          return;
        }
        if (options.path.contains('/reimbursements')) {
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 200,
              data: <String, dynamic>{
                'items': <Map<String, dynamic>>[
                  <String, dynamic>{
                    'id': 'rb1',
                    'claimNo': 'RB-202612-0001',
                    'fromDate': '2026-12-01',
                    'toDate': '2026-12-05',
                    'totalOriginal': 125000,
                    'status': 'SUBMITTED',
                    'hasDuplicateBill': true,
                    'pendingLabel': 'Pending with Rohan',
                    'ageing': <String, dynamic>{'ageingBand': 'NORMAL', 'pendingAgeHours': 3},
                  },
                ],
              },
            ),
          );
          return;
        }
        handler.resolve(
          Response<Map<String, dynamic>>(
            requestOptions: options,
            statusCode: 200,
            data: <String, dynamic>{
              'items': <Map<String, dynamic>>[
                <String, dynamic>{
                  'id': 'a1',
                  'date': '2026-12-21',
                  'status': 'PRESENT',
                  'workedMinutes': 510,
                  'checkInLocationName': 'HQ',
                  'workedOnNonWorkingDay': false,
                },
              ],
            },
          ),
        );
      },
    ),
  );
  return mockDio;
}

void main() {
  testWidgets('unauthenticated app shows login screen with password toggle',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          authControllerProvider.overrideWith(
            (_) => _FakeAuthController(const AuthState(initialized: true)),
          ),
        ],
        child: const HrmsApp(),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Swadesh HRMS'), findsOneWidget);
    expect(find.text('Employee Code'), findsOneWidget);
    expect(find.text('Password'), findsOneWidget);
    expect(find.text('Forgot password?'), findsOneWidget);
    expect(find.byIcon(Icons.visibility), findsOneWidget);

    await tester.tap(find.byIcon(Icons.visibility));
    await tester.pump();
    expect(find.byIcon(Icons.visibility_off), findsOneWidget);
  });

  testWidgets('location consent screen renders disclosure and button',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [dioProvider.overrideWithValue(_makeMockDio())],
        child: const MaterialApp(home: LocationConsentScreen()),
      ),
    );
    expect(find.text('Foreground Location Disclosure'), findsOneWidget);
    expect(find.text('Accept & Continue'), findsOneWidget);
  });

  testWidgets('MainShell shows 5 tabs for EMPLOYEE and Home GPS prompt',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          dioProvider.overrideWithValue(_makeMockDio()),
          locationServiceProvider.overrideWithValue(_FakeLocationService()),
          secureStorageProvider.overrideWithValue(_InMemorySecureStorage()),
          authControllerProvider.overrideWith(
            (_) => _FakeAuthController(
              const AuthState(
                initialized: true,
                user: AuthUserInfo(
                  id: '1',
                  employeeCode: 'EMP001',
                  name: 'Asha',
                  role: 'EMPLOYEE',
                ),
              ),
            ),
          ),
        ],
        child: const MaterialApp(home: MainShell()),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.byType(NavigationDestination), findsNWidgets(5));
    expect(find.text('Approvals'), findsNothing);
    expect(find.text('Enable location'), findsOneWidget);
  });

  testWidgets('MainShell shows 6 tabs including Approvals for MANAGER',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          dioProvider.overrideWithValue(_makeMockDio()),
          locationServiceProvider.overrideWithValue(_FakeLocationService()),
          secureStorageProvider.overrideWithValue(_InMemorySecureStorage()),
          authControllerProvider.overrideWith(
            (_) => _FakeAuthController(
              const AuthState(
                initialized: true,
                user: AuthUserInfo(
                  id: '2',
                  employeeCode: 'MGR001',
                  name: 'Rohan',
                  role: 'MANAGER',
                ),
              ),
            ),
          ),
        ],
        child: const MaterialApp(home: MainShell()),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.byType(NavigationDestination), findsNWidgets(6));
    expect(find.text('Approvals'), findsOneWidget);
  });

  testWidgets('AttendanceScreen renders summary tiles and Week/Month toggle',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          dioProvider.overrideWithValue(_makeMockDio()),
          secureStorageProvider.overrideWithValue(_InMemorySecureStorage()),
        ],
        child: const MaterialApp(home: Scaffold(body: AttendanceScreen())),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Week'), findsOneWidget);
    expect(find.text('Month'), findsOneWidget);
    expect(find.text('Present'), findsOneWidget);
    expect(find.text('14'), findsOneWidget);
    expect(find.text('21 Dec 2026'), findsOneWidget);
  });

  testWidgets('AgeingChip displays text band and duration', (WidgetTester tester) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(
          body: Column(
            children: [
              AgeingChip(band: 'NORMAL', hours: 47),
              AgeingChip(band: 'AGEING', hours: 48),
              AgeingChip(band: 'OVERDUE', hours: 120),
            ],
          ),
        ),
      ),
    );
    expect(find.text('NORMAL · 1d 23h'), findsOneWidget);
    expect(find.text('AGEING · 2d 0h'), findsOneWidget);
    expect(find.text('OVERDUE · 5d 0h'), findsOneWidget);
  });

  testWidgets('LeaveScreen renders balances, Apply leave and AgeingChip',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          dioProvider.overrideWithValue(_makeMockDio()),
          secureStorageProvider.overrideWithValue(_InMemorySecureStorage()),
        ],
        child: const MaterialApp(home: Scaffold(body: LeaveScreen())),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('CL'), findsOneWidget);
    expect(find.text('Apply leave'), findsOneWidget);
    expect(find.text('AGEING · 2d 2h'), findsOneWidget);
  });

  testWidgets('CorrectionsScreen renders correction request and submit button',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [dioProvider.overrideWithValue(_makeMockDio())],
        child: const MaterialApp(home: Scaffold(body: CorrectionsScreen())),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Request correction'), findsOneWidget);
    expect(find.text('Client visit GPS issue'), findsOneWidget);
  });

  testWidgets('ApprovalsScreen renders pending card, OVERDUE chip and actions',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [dioProvider.overrideWithValue(_makeMockDio())],
        child: const MaterialApp(home: Scaffold(body: ApprovalsScreen())),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Asha (EMP001)'), findsOneWidget);
    expect(find.text('OVERDUE · 5d 5h'), findsOneWidget);
    expect(find.text('Approve'), findsOneWidget);
    expect(find.text('Reject'), findsOneWidget);
  });

  testWidgets('WeekoffScreen renders baseline badge, Swap button and request card',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          dioProvider.overrideWithValue(_makeMockDio()),
          secureStorageProvider.overrideWithValue(_InMemorySecureStorage()),
        ],
        child: const MaterialApp(home: Scaffold(body: WeekoffScreen())),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Baseline: SUNDAY'), findsOneWidget);
    expect(find.text('Swap week-off'), findsOneWidget);
    expect(find.text('Weekend travel'), findsOneWidget);
    expect(find.text('Pending with HR'), findsOneWidget);
  });

  testWidgets('ReimbursementsScreen renders claim card, duplicate badge and INR amount',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          dioProvider.overrideWithValue(_makeMockDio()),
          secureStorageProvider.overrideWithValue(_InMemorySecureStorage()),
        ],
        child: const MaterialApp(home: Scaffold(body: ReimbursementsScreen())),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('RB-202612-0001'), findsOneWidget);
    expect(find.text('New claim draft'), findsOneWidget);
    expect(find.text('Duplicate Bill'), findsOneWidget);
    expect(find.text('Pending with Rohan'), findsOneWidget);
  });

  testWidgets('PayslipsScreen renders published payslip card and Download PDF button',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          dioProvider.overrideWithValue(_makeMockDio()),
          secureStorageProvider.overrideWithValue(_InMemorySecureStorage()),
        ],
        child: const MaterialApp(home: PayslipsScreen()),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('My Payslips'), findsOneWidget);
    expect(find.text('Apr-2026'), findsOneWidget);
    expect(find.text('PS-202604-EMP001'), findsOneWidget);
    expect(find.text('PAID'), findsOneWidget);
    expect(find.text('Download PDF'), findsOneWidget);
  });
}
