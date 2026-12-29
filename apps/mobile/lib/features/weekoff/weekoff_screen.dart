import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/common_widgets.dart';

const Color _weekoffPurple = Color(0xFF6A4FB3);
const Color _weekoffPurpleBg = Color(0xFFF2ECFA);

class WeekoffScreen extends ConsumerStatefulWidget {
  const WeekoffScreen({super.key});

  @override
  ConsumerState<WeekoffScreen> createState() => _WeekoffScreenState();
}

class _WeekoffScreenState extends ConsumerState<WeekoffScreen> {
  static const _cacheKey = 'hrms_weekoff_cache_v1';

  bool _loading = true;
  bool _offline = false;
  String? _error;
  Map<String, dynamic>? _context;
  List<Map<String, dynamic>> _items = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load({String? weekStart}) async {
    setState(() {
      _loading = true;
      _error = null;
      _offline = false;
    });
    final dio = ref.read(dioProvider);
    final storage = ref.read(secureStorageProvider);
    try {
      final ctxPath = weekStart != null
          ? '/api/v1/weekoff/context?week_start=$weekStart'
          : '/api/v1/weekoff/context';
      final results = await Future.wait([
        dio.get<Map<String, dynamic>>(ctxPath),
        dio.get<Map<String, dynamic>>('/api/v1/weekoff/requests'),
      ]);
      final ctxData = results[0].data ?? <String, dynamic>{};
      final reqItems = (results[1].data?['items'] as List<dynamic>? ?? [])
          .cast<Map<String, dynamic>>();
      await storage.write(
        key: _cacheKey,
        value: jsonEncode({'context': ctxData, 'items': reqItems}),
      );
      if (!mounted) return;
      setState(() {
        _context = ctxData;
        _items = reqItems;
        _loading = false;
      });
    } catch (_) {
      final cached = await storage.read(key: _cacheKey);
      if (cached != null) {
        try {
          final parsed = jsonDecode(cached) as Map<String, dynamic>;
          if (!mounted) return;
          setState(() {
            _context = parsed['context'] as Map<String, dynamic>?;
            _items = (parsed['items'] as List<dynamic>? ?? [])
                .cast<Map<String, dynamic>>();
            _offline = true;
            _loading = false;
          });
          return;
        } catch (_) {}
      }
      if (!mounted) return;
      setState(() {
        _error = 'Unable to load week-off swap details.';
        _loading = false;
      });
    }
  }

  Future<void> _openSwapSheet() async {
    final days = (_context?['days'] as List<dynamic>? ?? [])
        .cast<Map<String, dynamic>>();
    final eligibleDays = days.where((d) => d['eligible'] == true).toList();
    if (eligibleDays.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('No eligible replacement days available in this week.'),
        ),
      );
      return;
    }

    String selectedDate = eligibleDays.first['date']?.toString() ?? '';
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
                'Request Week-off Swap',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
              ),
              const SizedBox(height: 12),
              DropdownButtonFormField<String>(
                value: selectedDate,
                decoration: const InputDecoration(
                  labelText: 'Replacement Off Day',
                  border: OutlineInputBorder(),
                ),
                items: eligibleDays
                    .map(
                      (d) => DropdownMenuItem(
                        value: d['date']?.toString() ?? '',
                        child: Text(formatIndianDate(d['date']?.toString())),
                      ),
                    )
                    .toList(),
                onChanged: (v) =>
                    setSheetState(() => selectedDate = v ?? selectedDate),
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
                label: 'Submit Swap Request',
                loading: saving,
                onPressed: () async {
                  if (reasonCtrl.text.trim().length < 3) {
                    setSheetState(() => formErr = 'Enter a brief reason.');
                    return;
                  }
                  setSheetState(() {
                    saving = true;
                    formErr = null;
                  });
                  try {
                    await ref.read(dioProvider).post(
                      '/api/v1/weekoff/requests',
                      data: {
                        'weekoff_date': selectedDate,
                        'reason': reasonCtrl.text.trim(),
                      },
                    );
                    if (ctx.mounted) Navigator.pop(ctx);
                    await _load(
                      weekStart: _context?['weekStartDate']?.toString(),
                    );
                  } catch (_) {
                    setSheetState(() {
                      saving = false;
                      formErr = 'Could not submit week-off swap request.';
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

  Future<void> _cancel(String id) async {
    try {
      await ref.read(dioProvider).post('/api/v1/weekoff/requests/$id/cancel');
      await _load(weekStart: _context?['weekStartDate']?.toString());
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Could not cancel swap request.')),
      );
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

    final baseline = _context?['baselineDay']?.toString() ?? 'SUNDAY';
    final minNotice = _context?['minNoticeDays'] ?? 1;
    final weekStart = _context?['weekStartDate']?.toString();
    final weekEnd = _context?['weekEndDate']?.toString();

    return RefreshIndicator(
      onRefresh: () => _load(weekStart: weekStart),
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (_offline)
            Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFFFF3E0),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Text(
                'Offline — showing cached read-only week-off data.',
                style: TextStyle(color: Color(0xFFB26A00), fontSize: 12),
              ),
            ),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Wrap(
                    spacing: 8,
                    runSpacing: 6,
                    children: [
                      StatusChip(
                        label: 'Baseline: $baseline',
                        color: _weekoffPurple,
                        background: _weekoffPurpleBg,
                      ),
                      StatusChip(
                        label: 'Notice: ${minNotice}d',
                        color: AppTheme.mutedText,
                        background: const Color(0xFFF1F4F8),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Week: ${formatIndianDate(weekStart)} – ${formatIndianDate(weekEnd)}',
                    style: const TextStyle(
                      fontSize: 13,
                      color: AppTheme.mutedText,
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          PrimaryButton(
            label: 'Swap week-off',
            onPressed: _offline ? null : _openSwapSheet,
          ),
          const SizedBox(height: 16),
          if (_items.isEmpty)
            const EmptyState(
              icon: Icons.event_repeat_outlined,
              title: 'No week-off swaps yet',
              description: 'Swap requests for your weekly off will appear here.',
            )
          else
            ..._items.map((r) {
              final status = r['status']?.toString() ?? '';
              final ageing = r['ageing'] as Map<String, dynamic>?;
              final isPending = status == 'PENDING_HR';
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
                          StatusChip(
                            label:
                                '${formatIndianDate(r['replacesDate']?.toString())} → ${formatIndianDate(r['weekoffDate']?.toString())}',
                            color: _weekoffPurple,
                            background: _weekoffPurpleBg,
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
                        r['reason']?.toString() ?? '',
                        style: const TextStyle(
                          fontSize: 13,
                          color: AppTheme.mutedText,
                        ),
                      ),
                      if (r['pendingLabel'] != null) ...[
                        const SizedBox(height: 4),
                        Text(
                          r['pendingLabel'].toString(),
                          style: const TextStyle(
                            fontSize: 12,
                            color: AppTheme.primary,
                          ),
                        ),
                      ],
                      if (isPending && !_offline) ...[
                        const SizedBox(height: 8),
                        Align(
                          alignment: Alignment.centerRight,
                          child: TextButton(
                            onPressed: () => _cancel(r['id']?.toString() ?? ''),
                            child: const Text('Cancel Request'),
                          ),
                        ),
                      ],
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
