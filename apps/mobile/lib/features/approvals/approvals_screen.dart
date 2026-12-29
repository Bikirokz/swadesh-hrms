import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/common_widgets.dart';

class ApprovalsScreen extends ConsumerStatefulWidget {
  const ApprovalsScreen({super.key});

  @override
  ConsumerState<ApprovalsScreen> createState() => _ApprovalsScreenState();
}

class _ApprovalsScreenState extends ConsumerState<ApprovalsScreen> {
  bool _loading = true;
  String? _error;
  String _filterType = 'ALL';
  List<Map<String, dynamic>> _items = [];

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
      final res = await ref
          .read(dioProvider)
          .get<Map<String, dynamic>>('/api/v1/approvals/pending');
      if (!mounted) return;
      setState(() {
        _items = (res.data?['items'] as List<dynamic>? ?? [])
            .cast<Map<String, dynamic>>();
        _loading = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _error = 'Unable to load pending approvals.';
        _loading = false;
      });
    }
  }

  Future<void> _decide(String id, String action) async {
    final ctrl = TextEditingController();
    final confirmed = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      builder: (ctx) => Padding(
        padding: EdgeInsets.fromLTRB(
          16,
          16,
          16,
          MediaQuery.of(ctx).viewInsets.bottom + 16,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              action == 'approve' ? 'Approve Request' : 'Reject Request',
              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: ctrl,
              maxLines: 2,
              decoration: InputDecoration(
                labelText: action == 'reject'
                    ? 'Comment (mandatory)'
                    : 'Comment (optional)',
                border: const OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 12),
            PrimaryButton(
              label: action == 'approve' ? 'Confirm Approve' : 'Confirm Reject',
              onPressed: () {
                if (action == 'reject' && ctrl.text.trim().isEmpty) return;
                Navigator.pop(ctx, true);
              },
            ),
          ],
        ),
      ),
    );
    if (confirmed != true) return;
    try {
      await ref.read(dioProvider).post(
        '/api/v1/approvals/$id/$action',
        data: {if (ctrl.text.trim().isNotEmpty) 'comment': ctrl.text.trim()},
      );
      await _load();
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Could not submit decision.')),
      );
    }
  }

  Future<void> _showHistory(String id) async {
    try {
      final res = await ref
          .read(dioProvider)
          .get<Map<String, dynamic>>('/api/v1/approvals/$id');
      final steps = (res.data?['steps'] as List<dynamic>? ?? [])
          .cast<Map<String, dynamic>>();
      if (!mounted) return;
      await showDialog<void>(
        context: context,
        builder: (ctx) => AlertDialog(
          title: const Text('Approval History'),
          content: SingleChildScrollView(child: ApprovalTimeline(steps: steps)),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Close'),
            ),
          ],
        ),
      );
    } catch (_) {}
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

    final filtered = _filterType == 'ALL'
        ? _items
        : _items.where((i) => i['entityType'] == _filterType).toList();

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: ['ALL', 'LEAVE', 'WEEKOFF', 'REIMBURSEMENT', 'ATTENDANCE_CORRECTION'].map((type) {
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text(type.replaceAll('_', ' ')),
                    selected: _filterType == type,
                    onSelected: (_) => setState(() => _filterType = type),
                  ),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 12),
          if (filtered.isEmpty)
            const EmptyState(
              icon: Icons.approval_outlined,
              title: 'Queue is clear',
              description: 'No pending approvals require your action right now.',
            )
          else
            ...filtered.map((item) {
              final requester = item['requester'] as Map<String, dynamic>? ?? {};
              final approver =
                  item['currentApprover'] as Map<String, dynamic>? ?? {};
              final id = item['id']?.toString() ?? '';
              return Card(
                margin: const EdgeInsets.only(bottom: 12),
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Wrap(
                        spacing: 8,
                        runSpacing: 6,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        children: [
                          Text(
                            '${requester['name'] ?? ''} (${requester['employeeCode'] ?? ''})',
                            style: const TextStyle(fontWeight: FontWeight.w600),
                          ),
                          AgeingChip(
                            band: item['ageingBand']?.toString() ?? 'NORMAL',
                            hours: item['pendingAgeHours'] as num?,
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(
                        '${(item['entityType'] ?? '').toString().replaceAll('_', ' ')} · ${approver['label'] ?? ''}',
                        style: const TextStyle(
                          fontSize: 13,
                          color: AppTheme.mutedText,
                        ),
                      ),
                      const SizedBox(height: 10),
                      Row(
                        children: [
                          TextButton(
                            onPressed: () => _showHistory(id),
                            child: const Text('History'),
                          ),
                          const Spacer(),
                          OutlinedButton(
                            onPressed: () => _decide(id, 'reject'),
                            child: const Text(
                              'Reject',
                              style: TextStyle(color: AppTheme.danger),
                            ),
                          ),
                          const SizedBox(width: 8),
                          FilledButton(
                            onPressed: () => _decide(id, 'approve'),
                            child: const Text('Approve'),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              );
            }),
        ],
      ),
    );
  }
}
