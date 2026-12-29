import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/auth/auth_state.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/common_widgets.dart';
import '../reimbursements/reimbursements_screen.dart';

const _externalUrlChannel = MethodChannel('com.swadesh.hrms/external_url');

class PayslipsScreen extends ConsumerStatefulWidget {
  const PayslipsScreen({super.key});

  @override
  ConsumerState<PayslipsScreen> createState() => _PayslipsScreenState();
}

class _PayslipsScreenState extends ConsumerState<PayslipsScreen> {
  static const _cacheKey = 'hrms_payslips_cache_v1';

  bool _loading = true;
  bool _offline = false;
  String? _error;
  List<Map<String, dynamic>> _items = [];
  String? _downloadingId;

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
    try {
      final res = await dio.get<Map<String, dynamic>>('/api/v1/payslips');
      final list = (res.data?['items'] as List<dynamic>? ?? [])
          .cast<Map<String, dynamic>>();
      await storage.write(key: _cacheKey, value: jsonEncode({'items': list}));
      if (!mounted) return;
      setState(() {
        _items = list;
        _loading = false;
      });
    } catch (_) {
      final cached = await storage.read(key: _cacheKey);
      if (cached != null) {
        try {
          final parsed = jsonDecode(cached) as Map<String, dynamic>;
          if (!mounted) return;
          setState(() {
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
        _error = 'Unable to load payslips.';
        _loading = false;
      });
    }
  }

  Future<void> _download(String id) async {
    setState(() => _downloadingId = id);
    try {
      final res = await ref
          .read(dioProvider)
          .get<Map<String, dynamic>>('/api/v1/payslips/$id/download?disposition=attachment');
      final url = res.data?['url'] as String?;
      if (url == null || url.isEmpty) {
        throw Exception('Signed URL missing');
      }
      try {
        await _externalUrlChannel.invokeMethod<bool>('openUrl', {'url': url});
      } catch (_) {
        if (!mounted) return;
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Link ready — no PDF viewer found on device.')),
        );
      }
    } catch (err) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(extractDioErrorMessage(err))),
      );
    } finally {
      if (mounted) setState(() => _downloadingId = null);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('My Payslips')),
      body: RefreshIndicator(
        onRefresh: _load,
        child: _loading
            ? const Center(child: CircularProgressIndicator())
            : _error != null
                ? ListView(
                    padding: const EdgeInsets.all(16),
                    children: [ErrorRetry(message: _error!, onRetry: _load)],
                  )
                : _items.isEmpty
                    ? ListView(
                        padding: const EdgeInsets.all(24),
                        children: const [
                          Center(
                            child: Text(
                              'No payslips published yet.',
                              style: TextStyle(color: AppTheme.mutedText),
                            ),
                          ),
                        ],
                      )
                    : ListView(
                        padding: const EdgeInsets.all(16),
                        children: [
                          if (_offline)
                            Container(
                              margin: const EdgeInsets.only(bottom: 12),
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: const Color(0xFFFFF3E0),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: const Text(
                                'Offline — showing cached payslip metadata. Connect to download PDFs.',
                                style: TextStyle(fontSize: 12, color: Color(0xFFB26A00)),
                              ),
                            ),
                          for (final p in _items)
                            Card(
                              margin: const EdgeInsets.only(bottom: 12),
                              child: Padding(
                                padding: const EdgeInsets.all(16),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      children: [
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment: CrossAxisAlignment.start,
                                            children: [
                                              Text(
                                                (p['periodLabel'] as String?) ?? '',
                                                style: const TextStyle(
                                                  fontSize: 16,
                                                  fontWeight: FontWeight.w600,
                                                ),
                                              ),
                                              Text(
                                                (p['payslipNo'] as String?) ?? '',
                                                style: const TextStyle(
                                                  fontSize: 12,
                                                  color: AppTheme.mutedText,
                                                ),
                                              ),
                                            ],
                                          ),
                                        ),
                                        StatusChip(
                                          label: (p['paymentStatus'] as String?) ?? 'UNPAID',
                                          color: p['paymentStatus'] == 'PAID'
                                              ? AppTheme.accent
                                              : AppTheme.primary,
                                        ),
                                      ],
                                    ),
                                    const SizedBox(height: 12),
                                    Row(
                                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                      children: [
                                        Text(
                                          'Paid: ${p['paidDays']} · LOP: ${p['lopDays']}',
                                          style: const TextStyle(
                                            fontSize: 12,
                                            color: AppTheme.mutedText,
                                          ),
                                        ),
                                        Text(
                                          formatInrPaise(p['netPayPaise']),
                                          style: const TextStyle(
                                            fontSize: 16,
                                            fontWeight: FontWeight.w700,
                                            color: AppTheme.primary,
                                          ),
                                        ),
                                      ],
                                    ),
                                    const SizedBox(height: 12),
                                    SizedBox(
                                      width: double.infinity,
                                      child: ElevatedButton.icon(
                                        icon: _downloadingId == p['id']
                                            ? const SizedBox(
                                                width: 16,
                                                height: 16,
                                                child: CircularProgressIndicator(strokeWidth: 2),
                                              )
                                            : const Icon(Icons.download_outlined, size: 18),
                                        label: const Text('Download PDF'),
                                        onPressed: _downloadingId == p['id']
                                            ? null
                                            : () => _download(p['id'] as String),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                        ],
                      ),
      ),
    );
  }
}
