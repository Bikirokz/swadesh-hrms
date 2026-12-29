import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/auth/auth_state.dart';
import '../../core/network/api_client.dart';
import '../../core/widgets/common_widgets.dart';

class DirectReportsScreen extends ConsumerStatefulWidget {
  const DirectReportsScreen({super.key});

  @override
  ConsumerState<DirectReportsScreen> createState() =>
      _DirectReportsScreenState();
}

class _DirectReportsScreenState extends ConsumerState<DirectReportsScreen> {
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
      final resp =
          await ref.read(dioProvider).get('/api/v1/users/direct-reports');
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
      appBar: AppBar(title: const Text('Direct Reports')),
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
                      title: 'No direct reports',
                      description:
                          'Employees reporting to you will appear here with basic details.',
                    )
                  : ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: _items.length,
                      itemBuilder: (context, idx) {
                        final emp = _items[idx] as Map<String, dynamic>;
                        return Card(
                          margin: const EdgeInsets.only(bottom: 12),
                          child: ListTile(
                            title: Text(
                              '${emp['name']} (${emp['employeeCode']})',
                              style: const TextStyle(fontWeight: FontWeight.w600),
                            ),
                            subtitle: Text(
                              [
                                (emp['department'] as Map?)?['name'],
                                emp['designation'],
                                emp['email'],
                                emp['phone'],
                              ].where((e) => e != null && '$e'.isNotEmpty).join(' · '),
                            ),
                            trailing: StatusChip.success(
                              (emp['status'] as String?) ?? 'ACTIVE',
                            ),
                          ),
                        );
                      },
                    ),
    );
  }
}
