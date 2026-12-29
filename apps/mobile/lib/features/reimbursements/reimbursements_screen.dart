import 'dart:convert';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/common_widgets.dart';
import 'receipt_picker_service.dart';

const List<String> reimbursementCategories = [
  'Travel',
  'Food',
  'Accommodation',
  'Fuel',
  'Other',
];

String formatInrPaise(dynamic raw) {
  final paise = (raw is num ? raw.round() : int.tryParse('$raw') ?? 0);
  final neg = paise < 0;
  final abs = paise.abs();
  final rupees = abs ~/ 100;
  final frac = (abs % 100).toString().padLeft(2, '0');
  return '${neg ? '-' : ''}₹ $rupees.$frac';
}

String _formatBytes(int bytes) {
  if (bytes < 1024) return '$bytes B';
  if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)} KB';
  return '${(bytes / (1024 * 1024)).toStringAsFixed(2)} MB';
}

class ReimbursementsScreen extends ConsumerStatefulWidget {
  const ReimbursementsScreen({super.key});

  @override
  ConsumerState<ReimbursementsScreen> createState() =>
      _ReimbursementsScreenState();
}

class _ReimbursementsScreenState extends ConsumerState<ReimbursementsScreen> {
  static const _cacheKey = 'hrms_reimbursements_cache_v1';

  bool _loading = true;
  bool _offline = false;
  String? _error;
  List<Map<String, dynamic>> _items = [];
  PickedReceipt? _recoveredReceipt;

  @override
  void initState() {
    super.initState();
    _checkLostData();
    _load();
  }

  Future<void> _checkLostData() async {
    final lost =
        await ref.read(receiptPickerServiceProvider).retrieveLostReceipt();
    if (lost != null && mounted) {
      setState(() => _recoveredReceipt = lost);
    }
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
      final res = await dio.get<Map<String, dynamic>>('/api/v1/reimbursements');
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
        _error = 'Unable to load reimbursement claims.';
        _loading = false;
      });
    }
  }

  Future<void> _openCreateDraftSheet() async {
    final today = DateTime.now().toIso8601String().substring(0, 10);
    final fromCtrl = TextEditingController(text: today);
    final toCtrl = TextEditingController(text: today);
    bool saving = false;
    String? err;

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheet) => Padding(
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
                'New Reimbursement Claim',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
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
              TextField(
                controller: toCtrl,
                decoration: const InputDecoration(
                  labelText: 'To Date (YYYY-MM-DD)',
                  border: OutlineInputBorder(),
                ),
              ),
              if (err != null) ...[
                const SizedBox(height: 8),
                Text(err!, style: const TextStyle(color: AppTheme.danger)),
              ],
              const SizedBox(height: 12),
              PrimaryButton(
                label: 'Create Draft',
                loading: saving,
                onPressed: () async {
                  setSheet(() {
                    saving = true;
                    err = null;
                  });
                  try {
                    final resp = await ref.read(dioProvider).post<Map<String, dynamic>>(
                      '/api/v1/reimbursements',
                      data: {
                        'from_date': fromCtrl.text.trim(),
                        'to_date': toCtrl.text.trim(),
                      },
                    );
                    final newId = resp.data?['id']?.toString();
                    if (ctx.mounted) Navigator.pop(ctx);
                    await _load();
                    if (newId != null && mounted) {
                      await _openClaimDetail(newId);
                    }
                  } catch (_) {
                    setSheet(() {
                      saving = false;
                      err = 'Could not create draft claim.';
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

  Future<void> _openClaimDetail(String id) async {
    final dio = ref.read(dioProvider);
    Map<String, dynamic> detail;
    List<Map<String, dynamic>> steps = [];
    try {
      final res =
          await dio.get<Map<String, dynamic>>('/api/v1/reimbursements/$id');
      detail = res.data ?? {};
      final approvalId = detail['approvalId']?.toString();
      if (approvalId != null && approvalId.isNotEmpty) {
        final appr = await dio
            .get<Map<String, dynamic>>('/api/v1/approvals/$approvalId')
            .catchError((_) => Response<Map<String, dynamic>>(
                  requestOptions: RequestOptions(path: ''),
                ));
        steps = (appr.data?['steps'] as List<dynamic>? ?? [])
            .cast<Map<String, dynamic>>();
      }
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Could not load claim details.')),
      );
      return;
    }

    if (!mounted) return;
    final picker = ref.read(receiptPickerServiceProvider);
    final isDraft = detail['status'] == 'DRAFT';
    final dateCtrl =
        TextEditingController(text: detail['fromDate']?.toString() ?? '');
    final descCtrl = TextEditingController();
    final amtCtrl = TextEditingController();
    String category = reimbursementCategories.first;
    PickedReceipt? attachment = isDraft ? _recoveredReceipt : null;
    bool uploading = false;
    double uploadProgress = 0;
    String? formErr;
    String? successMsg;

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheet) {
          Future<void> pick(Future<PickedReceipt?> Function() fn) async {
            setSheet(() {
              formErr = null;
              successMsg = null;
            });
            try {
              final picked = await fn();
              if (picked == null) return; // User cancelled cleanly
              setSheet(() {
                attachment = picked;
                _recoveredReceipt = null;
              });
            } on ReceiptValidationException catch (ve) {
              setSheet(() => formErr = ve.message);
            } catch (_) {
              setSheet(() => formErr = 'Unable to select file.');
            }
          }

          Future<void> refreshDetail() async {
            final res = await dio
                .get<Map<String, dynamic>>('/api/v1/reimbursements/$id');
            setSheet(() => detail = res.data ?? detail);
            await _load();
          }

          Future<void> addItem() async {
            if (attachment == null) {
              setSheet(() => formErr = 'Attach a JPG, PNG, or PDF bill.');
              return;
            }
            final parsed = double.tryParse(amtCtrl.text.trim());
            if (parsed == null || parsed <= 0) {
              setSheet(() => formErr = 'Enter a valid positive amount.');
              return;
            }
            final paise = (parsed * 100).round();
            if (descCtrl.text.trim().length < 2) {
              setSheet(() => formErr = 'Enter a short description.');
              return;
            }
            setSheet(() {
              uploading = true;
              uploadProgress = 0;
              formErr = null;
              successMsg = null;
            });
            try {
              final filePart = attachment!.bytes != null
                  ? MultipartFile.fromBytes(
                      attachment!.bytes!,
                      filename: attachment!.name,
                    )
                  : await MultipartFile.fromFile(
                      attachment!.path!,
                      filename: attachment!.name,
                    );
              final formData = FormData.fromMap({
                'purpose': 'REIMBURSEMENT_BILL',
                'file': filePart,
              });
              final uploadResp = await dio.post<Map<String, dynamic>>(
                '/api/v1/files',
                data: formData,
                onSendProgress: (sent, total) {
                  if (total > 0) {
                    setSheet(() => uploadProgress = sent / total);
                  }
                },
              );
              final fileId = uploadResp.data?['id']?.toString();
              if (fileId == null || fileId.isEmpty) {
                throw Exception('Missing uploaded file id');
              }
              final itemResp = await dio.post<Map<String, dynamic>>(
                '/api/v1/reimbursements/$id/items',
                data: {
                  'expense_date': dateCtrl.text.trim(),
                  'category': category,
                  'description': descCtrl.text.trim(),
                  'original_amount': paise,
                  'bill_file_id': fileId,
                },
              );
              final isDup = itemResp.data?['duplicateBillFlag'] == true;
              descCtrl.clear();
              amtCtrl.clear();
              setSheet(() {
                attachment = null;
                uploading = false;
                uploadProgress = 1;
                successMsg = isDup
                    ? 'Item added (Duplicate bill detected — flagged for approver).'
                    : 'Bill uploaded and item added.';
              });
              await refreshDetail();
            } on DioException catch (de) {
              final serverMsg = (de.response?.data is Map)
                  ? (de.response!.data as Map)['message']?.toString()
                  : null;
              setSheet(() {
                uploading = false;
                formErr = serverMsg ?? 'Upload failed. Please retry.';
              });
            } catch (_) {
              setSheet(() {
                uploading = false;
                formErr = 'Upload failed. Please retry.';
              });
            }
          }

          final items = (detail['items'] as List<dynamic>? ?? [])
              .cast<Map<String, dynamic>>();
          final status = detail['status']?.toString() ?? '';
          final editable = status == 'DRAFT';
          final cancellable = status == 'DRAFT' ||
              status == 'SUBMITTED' ||
              status == 'MANAGER_APPROVED';

          return SafeArea(
            child: Padding(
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
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            detail['claimNo']?.toString() ?? 'Claim',
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                        IconButton(
                          icon: const Icon(Icons.close),
                          onPressed: () => Navigator.pop(ctx),
                        ),
                      ],
                    ),
                    Text(
                      'Status: $status · Submitted: ${formatInrPaise(detail['totalOriginal'])} · Approved: ${formatInrPaise(detail['totalApproved'])}',
                      style: const TextStyle(
                        fontSize: 13,
                        color: AppTheme.mutedText,
                      ),
                    ),
                    const SizedBox(height: 12),
                    if (items.isEmpty)
                      const Text(
                        'No line items yet.',
                        style: TextStyle(color: AppTheme.mutedText),
                      )
                    else
                      ...items.map(
                        (it) => Container(
                          margin: const EdgeInsets.only(bottom: 8),
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: AppTheme.background,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: AppTheme.border),
                          ),
                          child: Row(
                            children: [
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      '${it['category']} · ${formatInrPaise(it['originalAmount'])} → ${formatInrPaise(it['approvedAmount'] ?? it['originalAmount'])}',
                                      style: const TextStyle(
                                        fontWeight: FontWeight.w600,
                                        fontSize: 13,
                                      ),
                                    ),
                                    Text(
                                      '${it['description'] ?? ''} (${it['billFilename'] ?? 'Bill'})',
                                      style: const TextStyle(
                                        fontSize: 12,
                                        color: AppTheme.mutedText,
                                      ),
                                    ),
                                    if (it['duplicateBillFlag'] == true)
                                      const Text(
                                        'Duplicate bill flagged',
                                        style: TextStyle(
                                          fontSize: 11,
                                          color: Color(0xFFB26A00),
                                          fontWeight: FontWeight.w600,
                                        ),
                                      ),
                                  ],
                                ),
                              ),
                              if (editable)
                                IconButton(
                                  icon: const Icon(Icons.delete_outline,
                                      color: AppTheme.danger),
                                  onPressed: () async {
                                    await dio.delete(
                                      '/api/v1/reimbursements/$id/items/${it['id']}',
                                    );
                                    await refreshDetail();
                                  },
                                ),
                            ],
                          ),
                        ),
                      ),
                    if (editable) ...[
                      const Divider(height: 24),
                      const Text(
                        'Add Expense Item',
                        style: TextStyle(fontWeight: FontWeight.w600),
                      ),
                      const SizedBox(height: 8),
                      TextField(
                        controller: dateCtrl,
                        decoration: const InputDecoration(
                          labelText: 'Expense Date (YYYY-MM-DD)',
                          border: OutlineInputBorder(),
                        ),
                      ),
                      const SizedBox(height: 8),
                      DropdownButtonFormField<String>(
                        value: category,
                        decoration: const InputDecoration(
                          labelText: 'Category',
                          border: OutlineInputBorder(),
                        ),
                        items: reimbursementCategories
                            .map((c) =>
                                DropdownMenuItem(value: c, child: Text(c)))
                            .toList(),
                        onChanged: (v) =>
                            setSheet(() => category = v ?? category),
                      ),
                      const SizedBox(height: 8),
                      TextField(
                        controller: descCtrl,
                        decoration: const InputDecoration(
                          labelText: 'Description',
                          border: OutlineInputBorder(),
                        ),
                      ),
                      const SizedBox(height: 8),
                      TextField(
                        controller: amtCtrl,
                        keyboardType: const TextInputType.numberWithOptions(
                          decimal: true,
                        ),
                        decoration: const InputDecoration(
                          labelText: 'Amount (INR ₹)',
                          border: OutlineInputBorder(),
                        ),
                      ),
                      const SizedBox(height: 10),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          OutlinedButton.icon(
                            onPressed: uploading
                                ? null
                                : () => pick(picker.pickFromCamera),
                            icon: const Icon(Icons.camera_alt_outlined),
                            label: const Text('Take Photo'),
                          ),
                          OutlinedButton.icon(
                            onPressed: uploading
                                ? null
                                : () => pick(picker.pickFromGallery),
                            icon: const Icon(Icons.photo_library_outlined),
                            label: const Text('Gallery'),
                          ),
                          OutlinedButton.icon(
                            onPressed:
                                uploading ? null : () => pick(picker.pickPdf),
                            icon: const Icon(Icons.picture_as_pdf_outlined),
                            label: const Text('Pick PDF'),
                          ),
                        ],
                      ),
                      if (attachment != null) ...[
                        const SizedBox(height: 8),
                        Container(
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: const Color(0xFFE8EEF8),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Row(
                            children: [
                              StatusChip(label: attachment!.extensionLabel),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  '${attachment!.name} (${_formatBytes(attachment!.sizeBytes)})',
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(fontSize: 12),
                                ),
                              ),
                              TextButton(
                                onPressed: uploading
                                    ? null
                                    : () => setSheet(() => attachment = null),
                                child: const Text('Remove'),
                              ),
                            ],
                          ),
                        ),
                      ],
                      if (uploading) ...[
                        const SizedBox(height: 8),
                        LinearProgressIndicator(
                          value: uploadProgress > 0 ? uploadProgress : null,
                        ),
                      ],
                      if (formErr != null) ...[
                        const SizedBox(height: 8),
                        Text(
                          formErr!,
                          style: const TextStyle(
                            color: AppTheme.danger,
                            fontSize: 12,
                          ),
                        ),
                      ],
                      if (successMsg != null) ...[
                        const SizedBox(height: 8),
                        Text(
                          successMsg!,
                          style: const TextStyle(
                            color: AppTheme.success,
                            fontSize: 12,
                          ),
                        ),
                      ],
                      const SizedBox(height: 10),
                      PrimaryButton(
                        label: 'Upload Bill & Add Item',
                        loading: uploading,
                        onPressed: addItem,
                      ),
                      const SizedBox(height: 8),
                      PrimaryButton(
                        label: 'Submit Claim',
                        onPressed: (uploading || items.isEmpty)
                            ? null
                            : () async {
                                try {
                                  await dio.post(
                                    '/api/v1/reimbursements/$id/submit',
                                  );
                                  if (ctx.mounted) Navigator.pop(ctx);
                                  await _load();
                                } catch (_) {
                                  setSheet(
                                    () => formErr = 'Could not submit claim.',
                                  );
                                }
                              },
                      ),
                    ],
                    if (steps.isNotEmpty) ...[
                      const Divider(height: 24),
                      const Text(
                        'Approval Timeline',
                        style: TextStyle(fontWeight: FontWeight.w600),
                      ),
                      const SizedBox(height: 8),
                      ApprovalTimeline(steps: steps),
                    ],
                    if (cancellable) ...[
                      const SizedBox(height: 8),
                      TextButton(
                        onPressed: () async {
                          await dio.post('/api/v1/reimbursements/$id/cancel');
                          if (ctx.mounted) Navigator.pop(ctx);
                          await _load();
                        },
                        child: const Text(
                          'Cancel Claim',
                          style: TextStyle(color: AppTheme.danger),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
          );
        },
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
          if (_recoveredReceipt != null)
            Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFE8F5E9),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                'Recovered camera photo: ${_recoveredReceipt!.name}. Open a draft claim to attach it.',
                style: const TextStyle(color: AppTheme.success, fontSize: 12),
              ),
            ),
          if (_offline)
            Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFFFF3E0),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Text(
                'Offline — showing cached read-only claims.',
                style: TextStyle(color: Color(0xFFB26A00), fontSize: 12),
              ),
            ),
          PrimaryButton(
            label: 'New claim draft',
            onPressed: _offline ? null : _openCreateDraftSheet,
          ),
          const SizedBox(height: 16),
          if (_items.isEmpty)
            const EmptyState(
              icon: Icons.account_balance_wallet_outlined,
              title: 'No claims yet',
              description: 'Expense claims you create or submit will appear here.',
            )
          else
            ..._items.map((c) {
              final status = c['status']?.toString() ?? '';
              final ageing = c['ageing'] as Map<String, dynamic>?;
              final isPending =
                  status == 'SUBMITTED' || status == 'MANAGER_APPROVED';
              final chip = status == 'PAID'
                  ? const StatusChip(
                      label: 'PAID',
                      color: AppTheme.accent,
                      background: Color(0xFFE0F2F1),
                    )
                  : status == 'APPROVED'
                      ? StatusChip.success(status)
                      : status == 'REJECTED'
                          ? StatusChip.danger(status)
                          : isPending
                              ? StatusChip.warning(status)
                              : StatusChip(label: status);
              return Card(
                margin: const EdgeInsets.only(bottom: 10),
                child: InkWell(
                  onTap: () => _openClaimDetail(c['id']?.toString() ?? ''),
                  borderRadius: BorderRadius.circular(12),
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
                              c['claimNo']?.toString() ?? '',
                              style:
                                  const TextStyle(fontWeight: FontWeight.w600),
                            ),
                            chip,
                            if (c['hasDuplicateBill'] == true)
                              StatusChip.warning('Duplicate Bill'),
                            if (isPending && ageing != null)
                              AgeingChip(
                                band: ageing['ageingBand']?.toString() ??
                                    'NORMAL',
                                hours: ageing['pendingAgeHours'] as num?,
                              ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        Text(
                          '${formatIndianDate(c['fromDate']?.toString())} – ${formatIndianDate(c['toDate']?.toString())} · ${formatInrPaise(c['totalOriginal'])}',
                          style: const TextStyle(
                            fontSize: 13,
                            color: AppTheme.mutedText,
                          ),
                        ),
                        if (c['pendingLabel'] != null) ...[
                          const SizedBox(height: 4),
                          Text(
                            c['pendingLabel'].toString(),
                            style: const TextStyle(
                              fontSize: 12,
                              color: AppTheme.primary,
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
              );
            }),
        ],
      ),
    );
  }
}
