import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/auth/auth_state.dart';
import '../../core/network/api_client.dart';
import '../../core/widgets/common_widgets.dart';

class TeamAttendanceScreen extends ConsumerStatefulWidget {
  const TeamAttendanceScreen({super.key});

  @override
  ConsumerState<TeamAttendanceScreen> createState() =>
      _TeamAttendanceScreenState();
}

class _TeamAttendanceScreenState extends ConsumerState<TeamAttendanceScreen> {
  List<dynamic> _items = const [];
  bool _loading = true;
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
      final resp = await ref.read(dioProvider).get('/api/v1/attendance/team');
      setState(() {
        _items = ((resp.data as Map)['items'] as List?) ?? const [];
        _loading = false;
      });
    } catch (err) {
      setState(() {
        _error = extractDioErrorMessage(err);
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Team Attendance')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Padding(
                  padding: const EdgeInsets.all(16),
                  child: ErrorRetry(message: _error!, onRetry: _load),
                )
              : _items.isEmpty
                  ? const EmptyState(
                      icon: Icons.groups_outlined,
                      title: 'No team attendance records',
                      description: 'Direct report attendance rows appear here.',
                    )
                  : ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: _items.length,
                      itemBuilder: (context, idx) {
                        final r = _items[idx] as Map<String, dynamic>;
                        return Card(
                          margin: const EdgeInsets.only(bottom: 8),
                          child: ListTile(
                            title: Text('${r['employeeName']} (${r['employeeCode']})'),
                            subtitle: Text(
                              '${formatIndianDate(r['date'] as String?)} · ${r['workedMinutes']} min',
                            ),
                            trailing: StatusChip(label: '${r['status']}'),
                          ),
                        );
                      },
                    ),
    );
  }
}
