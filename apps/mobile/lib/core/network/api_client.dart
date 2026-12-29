import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:hrms_api_client/hrms_api_client.dart';

const String defaultApiBaseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://10.0.2.2:3001',
);

const String accessTokenKey = 'hrms_access_token';
const String refreshTokenKey = 'hrms_refresh_token';

final secureStorageProvider = Provider<FlutterSecureStorage>((ref) {
  return const FlutterSecureStorage();
});

final dioProvider = Provider<Dio>((ref) {
  final storage = ref.watch(secureStorageProvider);
  final dio = Dio(
    BaseOptions(
      baseUrl: defaultApiBaseUrl,
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 15),
      headers: const {'Content-Type': 'application/json'},
    ),
  );

  Future<String?>? refreshInFlight;

  dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) async {
        final isAuthPublic = options.path.contains('/auth/login') ||
            options.path.contains('/auth/refresh') ||
            options.path.contains('/auth/forgot-password') ||
            options.path.contains('/auth/verify-otp') ||
            options.path.contains('/auth/reset-password') ||
            options.path.contains('/health');
        if (!isAuthPublic) {
          final token = await storage.read(key: accessTokenKey);
          if (token != null && token.isNotEmpty) {
            options.headers['Authorization'] = 'Bearer $token';
          }
        }
        handler.next(options);
      },
      onError: (err, handler) async {
        final req = err.requestOptions;
        final alreadyRetried = req.extra['__retried'] == true;
        final isAuthEndpoint = req.path.contains('/auth/');

        if (err.response?.statusCode == 401 && !alreadyRetried && !isAuthEndpoint) {
          refreshInFlight ??= () async {
            try {
              final refreshToken = await storage.read(key: refreshTokenKey);
              if (refreshToken == null || refreshToken.isEmpty) {
                await storage.delete(key: accessTokenKey);
                await storage.delete(key: refreshTokenKey);
                return null;
              }
              final refreshDio = Dio(BaseOptions(baseUrl: defaultApiBaseUrl));
              final resp = await refreshDio.post(
                '/api/v1/auth/refresh',
                data: {'refresh_token': refreshToken, 'client': 'mobile'},
              );
              final data = resp.data as Map<String, dynamic>;
              final newAccess = data['accessToken'] as String?;
              final newRefresh = data['refreshToken'] as String?;
              if (newAccess != null && newRefresh != null) {
                await storage.write(key: accessTokenKey, value: newAccess);
                await storage.write(key: refreshTokenKey, value: newRefresh);
                return newAccess;
              }
              return null;
            } catch (_) {
              await storage.delete(key: accessTokenKey);
              await storage.delete(key: refreshTokenKey);
              return null;
            } finally {
              refreshInFlight = null;
            }
          }();

          final freshToken = await refreshInFlight;
          if (freshToken != null) {
            req.extra['__retried'] = true;
            req.headers['Authorization'] = 'Bearer $freshToken';
            try {
              final retryResp = await dio.fetch(req);
              return handler.resolve(retryResp);
            } catch (retryErr) {
              if (retryErr is DioException) return handler.next(retryErr);
            }
          }
        }
        handler.next(err);
      },
    ),
  );

  return dio;
});

final hrmsApiClientProvider = Provider<HrmsApiClient>((ref) {
  final dio = ref.watch(dioProvider);
  return HrmsApiClient(dio: dio);
});
