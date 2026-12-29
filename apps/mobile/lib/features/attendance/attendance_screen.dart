import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/auth/auth_state.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/common_widgets.dart';

const String _attendanceCacheKey = 'hrms_attendance_cache_v1';

class AttendanceScreen extends ConsumerStatefulWidget {
  const AttendanceScreen({super.key});

  @override
  ConsumerState<AttendanceScreen> createState() => _AttendanceScreenState();
}

class _AttendanceScreenState extends ConsumerState<AttendanceScreen> {
  String _mode = 'month';
  List<dynamic> _rows = const [];
  Map<String, dynamic>? _summary;
  bool _loading = true;
  bool _fromCache = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  String _currentMonth() {
    final now = DateTime.now();
    return '${now.year}-${now.month.toString().padLeft(2, '0')}';
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
      _fromCache = false;
    });
    final now = DateTime.now();
    final month = _currentMonth();
    String from;
    String to;
    if (_mode == 'week') {
      final mon = now.subtract(Duration(days: now.weekday - 1));
      final sun = mon.add(const Duration(days: 6));
      from = _ymd(mon);
      to = _ymd(sun);
    } else {
      final last = DateTime(now.year, now.month + 1, 0).day;
      from = '$month-01';
      to = '$month-${last.toString().padLeft(2, '0')}';
    }

    try {
      final dio = ref.read(dioProvider);
      final listResp = await dio.get('/api/v1/attendance?from=$from&to=$to');
      final sumResp = await dio.get('/api/v1/attendance/summary?month=$month');
      final rows = ((listResp.data as Map)['items'] as List?) ?? const [];
      final sum = sumResp.data as Map<String, dynamic>;

      await ref.read(secureStorageProvider).write(
            key: _attendanceCacheKey,
            value: jsonEncode({'rows': rows, 'summary': sum}),
          );

      if (mounted) {
        setState(() {
          _rows = rows;
          _summary = sum;
          _loading = false;
        });
      }
    } catch (err) {
      final cached =
          await ref.read(secureStorageProvider).read(key: _attendanceCacheKey);
      if (cached != null) {
        final decoded = jsonDecode(cached) as Map<String, dynamic>;
        if (mounted) {
          setState(() {
            _rows = (decoded['rows'] as List?) ?? const [];
            _summary = decoded['summary'] as Map<String, dynamic>?;
            _fromCache = true;
            _loading = false;
          });
          return;
        }
      }
      if (mounted) {
        setState(() {
          _error = extractDioErrorMessage(err);
          _loading = false;
        });
      }
    }
  }

  String _ymd(DateTime d) =>
      '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

  Color _statusColor(String status) {
    switch (status) {
      case 'PRESENT':
        return AppTheme.success;
      case 'HALF_DAY':
        return AppTheme.warning;
      case 'ABSENT':
        return AppTheme.danger;
      case 'LEAVE':
        return AppTheme.primary;
      case 'WEEKOFF':
        return const Color(0xFF6A4FB3);
      default:
        return AppTheme.mutedText;
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return Padding(
        padding: const EdgeInsets.all(16),
        child: ErrorRetry(message: _error!, onRetry: _load),
      );
    }

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (_fromCache)
            Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFFFF3E0),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Text(
                'Offline — showing cached read-only attendance.',
                style: TextStyle(fontSize: 12, color: Color(0xFFB26A00)),
              ),
            ),
          SegmentedButton<String>(
            segments: const [
              ButtonSegment(value: 'week', label: Text('Week')),
              ButtonSegment(value: 'month', label: Text('Month')),
            ],
            selected: {_mode},
            onSelectionChanged: (s) {
              setState(() => _mode = s.first);
              _load();
            },
          ),
          const SizedBox(height: 16),
          if (_summary != null)
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                _tile('Present', '${_summary!['present']}', AppTheme.success),
                _tile('Half-day', '${_summary!['halfDay']}', AppTheme.warning),
                _tile('Absent', '${_summary!['absent']}', AppTheme.danger),
                _tile('Leave', '${_summary!['leave']}', AppTheme.primary),
                _tile('Week-off', '${_summary!['weekoff']}', const Color(0xFF6A4FB3)),
                _tile('Holiday', '${_summary!['holiday']}', AppTheme.mutedText),
                _tile('Hours', '${_summary!['totalWorkedHours']}', AppTheme.text),
              ],
            ),
          const SizedBox(height: 16),
          if (_rows.isEmpty)
            const EmptyState(
              icon: Icons.event_note_outlined,
              title: 'No attendance records',
              description: 'Attendance entries for this period will appear here.',
            )
          else
            ..._rows.map((raw) {
              final r = raw as Map<String, dynamic>;
              final status = (r['status'] as String?) ?? 'ABSENT';
              final color = _statusColor(status);
              return Card(
                margin: const EdgeInsets.only(bottom: 8),
                child: ListTile(
                  leading: Icon(Icons.circle, size: 12, color: color),
                  title: Text(formatIndianDate(r['date'] as String?)),
                  subtitle: Text(
                    '${((r['workedMinutes'] as num?) ?? 0) ~/ 60}h ${((r['workedMinutes'] as num?) ?? 0) % 60}m'
                    '${r['workedOnNonWorkingDay'] == true ? ' · Off-day punch' : ''}',
                  ),
                  trailing: StatusChip(
                    label: status,
                    color: color,
                    background: color.withOpacity(0.12),
                  ),
                  onTap: () => _showDetail(r),
                ),
              );
            }),
        ],
      ),
    );
  }

  Widget _tile(String label, String value, Color color) {
    return Container(
      width: 100,
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppTheme.border),
      ),
      child: Column(
        children: [
          Text(label, style: const TextStyle(fontSize: 11, color: AppTheme.mutedText)),
          const SizedBox(height: 2),
          Text(
            value,
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: color),
          ),
        ],
      ),
    );
  }

  void _showDetail(Map<String, dynamic> r) {
    showModalBottomSheet(
      context: context,
      builder: (_) => Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              formatIndianDate(r['date'] as String?),
              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 12),
            Text('Status: ${r['status']}'),
            Text('Location: ${r['checkInLocationName'] ?? '—'}'),
            Text('Worked: ${r['workedMinutes'] ?? 0} mins'),
            if (r['workedOnNonWorkingDay'] == true)
              const Padding(
                padding: EdgeInsets.only(top: 6),
                child: Text(
                  'Flag: Worked on non-working day',
                  style: TextStyle(color: Color(0xFF6A4FB3)),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
