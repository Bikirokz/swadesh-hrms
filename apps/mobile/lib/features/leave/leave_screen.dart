import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/common_widgets.dart';

class LeaveScreen extends ConsumerStatefulWidget {
  const LeaveScreen({super.key});

  @override
  ConsumerState<LeaveScreen> createState() => _LeaveScreenState();
}

class _LeaveScreenState extends ConsumerState<LeaveScreen> {
  static const _cacheKey = 'hrms_leave_cache_v1';

  bool _loading = true;
  bool _offline = false;
  String? _error;
  List<Map<String, dynamic>> _balances = [];
  List<Map<String, dynamic>> _requests = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
      _offline = false;
    });
    final dio = ref.read(dioProvider);
    final storage = ref.read(secureStorageProvider);
    final year = DateTime.now().year;

    try {
      final results = await Future.wait([
        dio.get<Map<String, dynamic>>('/api/v1/leave/balance?year=$year'),
        dio.get<Map<String, dynamic>>('/api/v1/leave/requests'),
      ]);
      final balItems = (results[0].data?['items'] as List<dynamic>? ?? [])
          .cast<Map<String, dynamic>>();
      final reqItems = (results[1].data?['items'] as List<dynamic>? ?? [])
          .cast<Map<String, dynamic>>();
      await storage.write(
        key: _cacheKey,
        value: jsonEncode({'balances': balItems, 'requests': reqItems}),
      );
      if (!mounted) return;
      setState(() {
        _balances = balItems;
        _requests = reqItems;
        _loading = false;
      });
    } catch (_) {
      final cached = await storage.read(key: _cacheKey);
      if (cached != null) {
        try {
          final parsed = jsonDecode(cached) as Map<String, dynamic>;
          if (!mounted) return;
          setState(() {
            _balances = (parsed['balances'] as List<dynamic>? ?? [])
                .cast<Map<String, dynamic>>();
            _requests = (parsed['requests'] as List<dynamic>? ?? [])
                .cast<Map<String, dynamic>>();
            _offline = true;
            _loading = false;
          });
          return;
        } catch (_) {}
      }
      if (!mounted) return;
      setState(() {
        _error = 'Unable to load leave balances and requests.';
        _loading = false;
      });
    }
  }

  Future<void> _openApplySheet() async {
    if (_balances.isEmpty) return;
    String selectedTypeId = _balances.first['leaveTypeId']?.toString() ?? '';
    final fromCtrl = TextEditingController(
      text: DateTime.now().toIso8601String().substring(0, 10),
    );
    final toCtrl = TextEditingController(
      text: DateTime.now().toIso8601String().substring(0, 10),
    );
    final reasonCtrl = TextEditingController();
    bool isHalfDay = false;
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
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text(
                  'Apply Leave',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 12),
                DropdownButtonFormField<String>(
                  value: selectedTypeId,
                  decoration: const InputDecoration(
                    labelText: 'Leave Type',
                    border: OutlineInputBorder(),
                  ),
                  items: _balances
                      .map(
                        (b) => DropdownMenuItem(
                          value: b['leaveTypeId']?.toString() ?? '',
                          child: Text('${b['name']} (${b['code']})'),
                        ),
                      )
                      .toList(),
                  onChanged: (v) =>
                      setSheetState(() => selectedTypeId = v ?? selectedTypeId),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: fromCtrl,
                  decoration: const InputDecoration(
                    labelText: 'From Date (YYYY-MM-DD)',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 12),
                if (!isHalfDay)
                  TextField(
                    controller: toCtrl,
                    decoration: const InputDecoration(
                      labelText: 'To Date (YYYY-MM-DD)',
                      border: OutlineInputBorder(),
                    ),
                  ),
                CheckboxListTile(
                  contentPadding: EdgeInsets.zero,
                  value: isHalfDay,
                  title: const Text('Half-day leave'),
                  onChanged: (v) =>
                      setSheetState(() => isHalfDay = v ?? false),
                ),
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
                  label: 'Submit Leave Request',
                  loading: saving,
                  onPressed: () async {
                    setSheetState(() {
                      saving = true;
                      formErr = null;
                    });
                    try {
                      await ref.read(dioProvider).post(
                        '/api/v1/leave/requests',
                        data: {
                          'leave_type_id': selectedTypeId,
                          'from_date': fromCtrl.text.trim(),
                          'to_date': isHalfDay
                              ? fromCtrl.text.trim()
                              : toCtrl.text.trim(),
                          'is_half_day': isHalfDay,
                          if (isHalfDay) 'half_day_session': 'FIRST',
                          'reason': reasonCtrl.text.trim(),
                        },
                      );
                      if (ctx.mounted) Navigator.pop(ctx);
                      await _load();
                    } catch (e) {
                      setSheetState(() {
                        saving = false;
                        formErr = 'Failed to submit leave request.';
                      });
                    }
                  },
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Future<void> _cancelRequest(String id) async {
    try {
      await ref.read(dioProvider).post('/api/v1/leave/requests/$id/cancel');
      await _load();
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Could not cancel request.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const Center(child: CircularProgressIndicator());
    }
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
          if (_offline)
            Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFFFF3E0),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Text(
                'Offline — showing cached read-only leave data.',
                style: TextStyle(color: Color(0xFFB26A00), fontSize: 12),
              ),
            ),
          SizedBox(
            height: 112,
            child: _balances.isEmpty
                ? const Center(child: Text('No leave types configured.'))
                : ListView.separated(
                    scrollDirection: Axis.horizontal,
                    itemCount: _balances.length,
                    separatorBuilder: (_, __) => const SizedBox(width: 12),
                    itemBuilder: (_, i) {
                      final b = _balances[i];
                      return Container(
                        width: 150,
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: AppTheme.surface,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppTheme.border),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              b['code']?.toString() ?? '',
                              style: const TextStyle(
                                fontSize: 12,
                                color: AppTheme.mutedText,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            Text(
                              '${b['available'] ?? 0}',
                              style: const TextStyle(
                                fontSize: 24,
                                fontWeight: FontWeight.w700,
                                color: AppTheme.primary,
                              ),
                            ),
                            Text(
                              'Used ${b['used'] ?? 0} · Pend ${b['pending'] ?? 0}',
                              style: const TextStyle(
                                fontSize: 11,
                                color: AppTheme.mutedText,
                              ),
                            ),
                          ],
                        ),
                      );
                    },
                  ),
          ),
          const SizedBox(height: 16),
          PrimaryButton(
            label: 'Apply leave',
            onPressed: _offline ? null : _openApplySheet,
          ),
          const SizedBox(height: 20),
          const Text(
            'My Requests',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 8),
          if (_requests.isEmpty)
            const EmptyState(
              icon: Icons.event_available_outlined,
              title: 'No leave requests yet',
              description: 'Tap Apply leave to submit your first request.',
            )
          else
            ..._requests.map((r) {
              final status = r['status']?.toString() ?? '';
              final ageing = r['ageing'] as Map<String, dynamic>?;
              final lt = r['leaveType'] as Map<String, dynamic>?;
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
                            '${lt?['name'] ?? 'Leave'} (${lt?['code'] ?? ''})',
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
                        '${formatIndianDate(r['fromDate']?.toString())} – ${formatIndianDate(r['toDate']?.toString())} · ${r['days']} day(s)',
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
                            onPressed: () =>
                                _cancelRequest(r['id']?.toString() ?? ''),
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
