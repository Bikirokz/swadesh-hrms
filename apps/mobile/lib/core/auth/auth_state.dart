import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../network/api_client.dart';

class AuthUserInfo {
  final String id;
  final String employeeCode;
  final String name;
  final String role;

  const AuthUserInfo({
    required this.id,
    required this.employeeCode,
    required this.name,
    required this.role,
  });

  factory AuthUserInfo.fromJson(Map<String, dynamic> json) => AuthUserInfo(
        id: json['id'] as String,
        employeeCode: json['employeeCode'] as String,
        name: json['name'] as String,
        role: json['role'] as String,
      );

  bool get isApprover => role == 'MANAGER' || role == 'HR' || role == 'ADMIN';
}

class AuthState {
  final bool initialized;
  final AuthUserInfo? user;
  final bool mustChangePassword;
  final bool locationConsentRequired;

  const AuthState({
    this.initialized = false,
    this.user,
    this.mustChangePassword = false,
    this.locationConsentRequired = false,
  });

  bool get isAuthenticated => user != null;

  AuthState copyWith({
    bool? initialized,
    AuthUserInfo? user,
    bool clearUser = false,
    bool? mustChangePassword,
    bool? locationConsentRequired,
  }) =>
      AuthState(
        initialized: initialized ?? this.initialized,
        user: clearUser ? null : (user ?? this.user),
        mustChangePassword: mustChangePassword ?? this.mustChangePassword,
        locationConsentRequired:
            locationConsentRequired ?? this.locationConsentRequired,
      );
}

class AuthController extends StateNotifier<AuthState> {
  final Dio _dio;
  final FlutterSecureStorage _storage;

  AuthController(this._dio, this._storage) : super(const AuthState());

  Future<void> bootstrap() async {
    final token = await _storage.read(key: accessTokenKey);
    if (token == null || token.isEmpty) {
      state = const AuthState(initialized: true);
      return;
    }
    try {
      final resp = await _dio.get('/api/v1/me');
      final data = resp.data as Map<String, dynamic>;
      state = AuthState(
        initialized: true,
        user: AuthUserInfo.fromJson(data),
        mustChangePassword: data['mustChangePassword'] == true,
        locationConsentRequired: data['locationConsentRequired'] == true,
      );
    } catch (_) {
      await _storage.delete(key: accessTokenKey);
      await _storage.delete(key: refreshTokenKey);
      state = const AuthState(initialized: true);
    }
  }

  Future<void> login(String employeeCode, String password) async {
    final resp = await _dio.post(
      '/api/v1/auth/login',
      data: {
        'employee_code': employeeCode.trim().toUpperCase(),
        'password': password,
        'client': 'mobile',
      },
    );
    final data = resp.data as Map<String, dynamic>;
    await _storage.write(key: accessTokenKey, value: data['accessToken'] as String);
    if (data['refreshToken'] != null) {
      await _storage.write(
        key: refreshTokenKey,
        value: data['refreshToken'] as String,
      );
    }
    state = AuthState(
      initialized: true,
      user: AuthUserInfo.fromJson(data['user'] as Map<String, dynamic>),
      mustChangePassword: data['mustChangePassword'] == true,
      locationConsentRequired: data['locationConsentRequired'] == true,
    );
  }

  Future<void> changePassword(String oldPassword, String newPassword) async {
    await _dio.post(
      '/api/v1/auth/change-password',
      data: {'old_password': oldPassword, 'new_password': newPassword},
    );
    await logout();
  }

  Future<void> acceptLocationConsent() async {
    await _dio.post('/api/v1/auth/accept-location-consent');
    state = state.copyWith(locationConsentRequired: false);
  }

  Future<void> logout() async {
    final refreshToken = await _storage.read(key: refreshTokenKey);
    try {
      await _dio.post(
        '/api/v1/auth/logout',
        data: refreshToken != null ? {'refresh_token': refreshToken} : {},
      );
    } catch (_) {
      // Ignore network errors while clearing local session.
    }
    await _storage.delete(key: accessTokenKey);
    await _storage.delete(key: refreshTokenKey);
    state = const AuthState(initialized: true);
  }
}

final authControllerProvider =
    StateNotifierProvider<AuthController, AuthState>((ref) {
  final controller = AuthController(
    ref.watch(dioProvider),
    ref.watch(secureStorageProvider),
  );
  return controller;
});

String extractDioErrorMessage(Object error) {
  if (error is DioException) {
    final data = error.response?.data;
    if (data is Map && data['message'] is String) {
      return data['message'] as String;
    }
    return error.message ?? 'Network error. Please try again.';
  }
  return error.toString();
}
