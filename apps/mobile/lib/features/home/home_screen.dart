import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/auth/auth_state.dart';
import '../../core/location/location_service.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/common_widgets.dart';

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> {
  Map<String, dynamic>? _today;
  LocationReadiness _readiness = LocationReadiness.ready;
  String? _rangeLabel;
  bool _loading = true;
  bool _punching = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final resp = await ref.read(dioProvider).get('/api/v1/attendance/today');
      final readiness =
          await ref.read(locationServiceProvider).checkReadiness();
      if (mounted) {
        setState(() {
          _today = resp.data as Map<String, dynamic>;
          _readiness = readiness;
          _loading = false;
        });
      }
      if (readiness == LocationReadiness.ready) {
        _refreshRangeHint();
      }
    } catch (err) {
      if (mounted) {
        setState(() {
          _error = extractDioErrorMessage(err);
          _loading = false;
        });
      }
    }
  }

  Future<void> _refreshRangeHint() async {
    try {
      final locs = (_today?['allowedLocations'] as List?) ?? const [];
      if (locs.isEmpty) return;
      final fix =
          await ref.read(locationServiceProvider).captureCurrentPosition();
      for (final raw in locs) {
        final l = raw as Map<String, dynamic>;
        final dist = haversineMeters(
          fix.lat,
          fix.lng,
          (l['latitude'] as num).toDouble(),
          (l['longitude'] as num).toDouble(),
        );
        if (dist <= (l['radiusM'] as num).toDouble()) {
          if (mounted) {
            setState(() => _rangeLabel = 'Within range of ${l['name']}');
          }
          return;
        }
      }
      if (mounted) {
        setState(() => _rangeLabel = 'Outside assigned office range');
      }
    } catch (_) {
      // Non-blocking hint; server validates strictly on punch.
    }
  }

  Future<void> _enableLocation() async {
    final svc = ref.read(locationServiceProvider);
    final next = await svc.checkReadiness(requestPermission: true);
    if (next == LocationReadiness.serviceDisabled) {
      await svc.openLocationSettings();
    } else if (next == LocationReadiness.permissionPermanentlyDenied) {
      await svc.openAppSettings();
    }
    if (mounted) setState(() => _readiness = next);
    if (next == LocationReadiness.ready) {
      _refreshRangeHint();
    }
  }

  Future<void> _punch(String endpoint) async {
    setState(() {
      _punching = true;
      _error = null;
    });
    try {
      final fix =
          await ref.read(locationServiceProvider).captureCurrentPosition();
      await ref.read(dioProvider).post(
        '/api/v1/attendance/$endpoint',
        data: {
          'lat': fix.lat,
          'lng': fix.lng,
          'accuracy_m': fix.accuracyM,
          'captured_at': fix.capturedAt.toIso8601String(),
          'is_mock': fix.isMock,
          'source': 'APP',
        },
      );
      await _load();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              endpoint == 'check-in'
                  ? 'Checked in successfully'
                  : 'Checked out successfully',
            ),
          ),
        );
      }
    } catch (err) {
      if (mounted) setState(() => _error = extractDioErrorMessage(err));
    } finally {
      if (mounted) setState(() => _punching = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = ref.watch(authControllerProvider).user;
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null && _today == null) {
      return Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            ErrorRetry(message: _error!, onRetry: _load),
            const SizedBox(height: 12),
            const Text(
              'Check-in is disabled offline. Reconnect and retry.',
              style: TextStyle(fontSize: 13, color: AppTheme.mutedText),
            ),
          ],
        ),
      );
    }

    final record = _today?['record'] as Map<String, dynamic>?;
    final hasIn = record?['checkInAt'] != null;
    final hasOut = record?['checkOutAt'] != null;
    final locationBlocked = _readiness != LocationReadiness.ready;

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(
            'Hello, ${user?.name ?? ''}',
            style: const TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.w700,
              color: AppTheme.text,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            formatIndianDate(_today?['date'] as String?),
            style: const TextStyle(fontSize: 14, color: AppTheme.mutedText),
          ),
          const SizedBox(height: 16),
          if (_error != null) ...[
            ErrorRetry(message: _error!, onRetry: _load),
            const SizedBox(height: 12),
          ],
          if (locationBlocked) ...[
            Card(
              color: const Color(0xFFFFF3E0),
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Text(
                      'Location Required for Attendance',
                      style: TextStyle(
                        fontWeight: FontWeight.w600,
                        color: Color(0xFFB26A00),
                      ),
                    ),
                    const SizedBox(height: 6),
                    const Text(
                      'Enable precise foreground GPS location to check in or out. No background location is used.',
                      style: TextStyle(fontSize: 13),
                    ),
                    const SizedBox(height: 12),
                    PrimaryButton(
                      label: 'Enable location',
                      onPressed: _enableLocation,
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
          ],
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        "Today's Status",
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      record != null
                          ? StatusChip.success(record['status'] as String)
                          : StatusChip.warning('Not checked in'),
                    ],
                  ),
                  if (_rangeLabel != null) ...[
                    const SizedBox(height: 10),
                    StatusChip(
                      label: _rangeLabel!,
                      color: _rangeLabel!.startsWith('Within')
                          ? AppTheme.accent
                          : AppTheme.danger,
                      background: _rangeLabel!.startsWith('Within')
                          ? const Color(0xFFE0F2F1)
                          : const Color(0xFFFFEBEE),
                    ),
                  ],
                  const SizedBox(height: 16),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('In: ${_formatTime(record?['checkInAt'] as String?)}'),
                      Text('Out: ${_formatTime(record?['checkOutAt'] as String?)}'),
                    ],
                  ),
                  const SizedBox(height: 20),
                  if (!hasIn)
                    PrimaryButton(
                      label: 'Check In',
                      loading: _punching,
                      onPressed:
                          locationBlocked ? null : () => _punch('check-in'),
                    )
                  else if (!hasOut)
                    PrimaryButton(
                      label: 'Check Out',
                      loading: _punching,
                      onPressed:
                          locationBlocked ? null : () => _punch('check-out'),
                    )
                  else
                    const StatusChip(
                      label: 'Attendance completed for today',
                      color: AppTheme.success,
                      background: Color(0xFFE8F5E9),
                    ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          Card(
            child: ListTile(
              leading: const Icon(
                Icons.receipt_long_outlined,
                color: AppTheme.primary,
              ),
              title: const Text('My Payslips'),
              trailing: const Icon(Icons.chevron_right),
              onTap: () => context.push('/payslips'),
            ),
          ),
          if (user?.isApprover ?? false) ...[
            const SizedBox(height: 12),
            Card(
              child: ListTile(
                leading: const Icon(
                  Icons.groups_outlined,
                  color: AppTheme.primary,
                ),
                title: const Text('Team Attendance'),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => context.push('/team-attendance'),
              ),
            ),
          ],
        ],
      ),
    );
  }

  String _formatTime(String? iso) {
    if (iso == null || iso.isEmpty) return '—';
    final dt = DateTime.tryParse(iso)?.toLocal();
    if (dt == null) return '—';
    final h = dt.hour % 12 == 0 ? 12 : dt.hour % 12;
    final m = dt.minute.toString().padLeft(2, '0');
    final ampm = dt.hour >= 12 ? 'PM' : 'AM';
    return '$h:$m $ampm';
  }
}
