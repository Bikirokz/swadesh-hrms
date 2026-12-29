import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../auth/auth_state.dart';
import '../../features/auth/force_change_password_screen.dart';
import '../../features/auth/forgot_password_screen.dart';
import '../../features/auth/location_consent_screen.dart';
import '../../features/auth/login_screen.dart';
import '../../features/health/splash_screen.dart';
import '../../features/home/main_shell.dart';
import '../../features/attendance/team_attendance_screen.dart';
import '../../features/profile/direct_reports_screen.dart';
import '../../features/payslips/payslips_screen.dart';

final appRouterProvider = Provider<GoRouter>((ref) {
  final auth = ref.watch(authControllerProvider);

  return GoRouter(
    initialLocation: '/',
    redirect: (context, state) {
      final path = state.uri.path;
      if (!auth.initialized) {
        return path == '/' ? null : '/';
      }
      if (!auth.isAuthenticated) {
        if (path == '/login' || path == '/forgot-password') {
          return null;
        }
        return '/login';
      }
      if (auth.mustChangePassword) {
        return path == '/change-password' ? null : '/change-password';
      }
      if (auth.locationConsentRequired) {
        return path == '/consent' ? null : '/consent';
      }
      if (path == '/' || path == '/login' || path == '/consent') {
        return '/home';
      }
      return null;
    },
    routes: [
      GoRoute(path: '/', builder: (_, __) => const SplashScreen()),
      GoRoute(path: '/login', builder: (_, __) => const LoginScreen()),
      GoRoute(
        path: '/forgot-password',
        builder: (_, __) => const ForgotPasswordScreen(),
      ),
      GoRoute(
        path: '/change-password',
        builder: (_, __) => const ForceChangePasswordScreen(),
      ),
      GoRoute(
        path: '/consent',
        builder: (_, __) => const LocationConsentScreen(),
      ),
      GoRoute(path: '/home', builder: (_, __) => const MainShell()),
      GoRoute(
        path: '/direct-reports',
        builder: (_, __) => const DirectReportsScreen(),
      ),
      GoRoute(
        path: '/team-attendance',
        builder: (_, __) => const TeamAttendanceScreen(),
      ),
      GoRoute(
        path: '/payslips',
        builder: (_, __) => const PayslipsScreen(),
      ),
    ],
  );
});
