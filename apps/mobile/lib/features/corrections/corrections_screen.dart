import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/common_widgets.dart';

class CorrectionsScreen extends ConsumerStatefulWidget {
  const CorrectionsScreen({super.key});

  @override
  ConsumerState<CorrectionsScreen> createState() => _CorrectionsScreenState();
}

class _CorrectionsScreenState extends ConsumerState<CorrectionsScreen> {
  bool _loading = true;
  String? _error;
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
          .get<Map<String, dynamic>>('/api/v1/attendance/corrections?scope=mine');
      if (!mounted) return;
      setState(() {
        _items = (res.data?['items'] as List<dynamic>? ?? [])
            .cast<Map<String, dynamic>>();
        _loading = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _error = 'Unable to load correction requests.';
        _loading = false;
      });
    }
  }

  Future<void> _openSubmitSheet() async {
    final dateCtrl = TextEditingController(
      text: DateTime.now().toIso8601String().substring(0, 10),
    );
    final reasonCtrl = TextEditingController();
    bool saving = false;
    String? formErr;

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheetState) => Padding(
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
              const Text(
                'Request Attendance Correction',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: dateCtrl,
                decoration: const InputDecoration(
                  labelText: 'Date (YYYY-MM-DD)',
                  border: OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: reasonCtrl,
                maxLines: 2,
                decoration: const InputDecoration(
                  labelText: 'Reason',
                  border: OutlineInputBorder(),
                ),
              ),
              if (formErr != null) ...[
                const SizedBox(height: 8),
                Text(formErr!, style: const TextStyle(color: AppTheme.danger)),
              ],
              const SizedBox(height: 12),
              PrimaryButton(
                label: 'Submit Request',
                loading: saving,
                onPressed: () async {
                  setSheetState(() {
                    saving = true;
                    formErr = null;
                  });
                  try {
                    final d = dateCtrl.text.trim();
                    await ref.read(dioProvider).post(
                      '/api/v1/attendance/corrections',
                      data: {
                        'date': d,
                        'requested_check_in': '${d}T09:00:00+05:30',
                        'requested_check_out': '${d}T18:00:00+05:30',
                        'reason': reasonCtrl.text.trim(),
                      },
                    );
                    if (ctx.mounted) Navigator.pop(ctx);
                    await _load();
                  } catch (_) {
                    setSheetState(() {
                      saving = false;
                      formErr = 'Submission failed. Check date and reason.';
                    });
                  }
                },
              ),
            ],
          ),
        ),
      ),
    );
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
          PrimaryButton(
            label: 'Request correction',
            onPressed: _openSubmitSheet,
          ),
          const SizedBox(height: 16),
          if (_items.isEmpty)
            const EmptyState(
              icon: Icons.receipt_long_outlined,
              title: 'No correction requests',
              description: 'Attendance regularisation requests will appear here.',
            )
          else
            ..._items.map((c) {
              final status = c['status']?.toString() ?? '';
              final ageing = c['ageing'] as Map<String, dynamic>?;
              final isPending =
                  status == 'PENDING_MANAGER' || status == 'PENDING_HR';
              return Card(
                margin: const EdgeInsets.only(bottom: 10),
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
                            formatIndianDate(c['date']?.toString()),
                            style: const TextStyle(fontWeight: FontWeight.w600),
                          ),
                          isPending
                              ? StatusChip.warning(status)
                              : status == 'APPROVED'
                                  ? StatusChip.success(status)
                                  : StatusChip.danger(status),
                          if (isPending && ageing != null)
                            AgeingChip(
                              band: ageing['ageingBand']?.toString() ?? 'NORMAL',
                              hours: ageing['pendingAgeHours'] as num?,
                            ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(
                        c['reason']?.toString() ?? '',
                        style: const TextStyle(
                          fontSize: 13,
                          color: AppTheme.mutedText,
                        ),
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
