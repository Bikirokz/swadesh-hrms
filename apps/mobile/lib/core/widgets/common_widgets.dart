import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

String formatIndianDate(String? iso) {
  if (iso == null || iso.isEmpty) return '—';
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  final match = RegExp(r'^(\d{4})-(\d{2})-(\d{2})').firstMatch(iso);
  if (match != null) {
    final y = match.group(1)!;
    final m = int.tryParse(match.group(2)!) ?? 1;
    final d = match.group(3)!;
    if (m >= 1 && m <= 12) return '$d ${months[m - 1]} $y';
  }
  return iso;
}

class StatusChip extends StatelessWidget {
  final String label;
  final Color color;
  final Color background;

  const StatusChip({
    super.key,
    required this.label,
    this.color = AppTheme.primary,
    this.background = const Color(0xFFE8EEF8),
  });

  factory StatusChip.success(String label) => StatusChip(
        label: label,
        color: AppTheme.success,
        background: const Color(0xFFE8F5E9),
      );

  factory StatusChip.warning(String label) => StatusChip(
        label: label,
        color: const Color(0xFFB26A00),
        background: const Color(0xFFFFF3E0),
      );

  factory StatusChip.danger(String label) => StatusChip(
        label: label,
        color: AppTheme.danger,
        background: const Color(0xFFFFEBEE),
      );

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: color,
          fontSize: 12,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}

class PrimaryButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final bool loading;

  const PrimaryButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.loading = false,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: double.infinity,
      height: 48,
      child: FilledButton(
        onPressed: loading ? null : onPressed,
        child: loading
            ? const SizedBox(
                width: 20,
                height: 20,
                child: CircularProgressIndicator(
                  strokeWidth: 2,
                  color: Colors.white,
                ),
              )
            : Text(label),
      ),
    );
  }
}

class EmptyState extends StatelessWidget {
  final IconData icon;
  final String title;
  final String description;

  const EmptyState({
    super.key,
    required this.icon,
    required this.title,
    required this.description,
  });

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 48, color: AppTheme.mutedText),
            const SizedBox(height: 12),
            Text(
              title,
              style: const TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w600,
                color: AppTheme.text,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 6),
            Text(
              description,
              style: const TextStyle(fontSize: 14, color: AppTheme.mutedText),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }
}

class AgeingChip extends StatelessWidget {
  final String band;
  final num? hours;

  const AgeingChip({
    super.key,
    required this.band,
    this.hours,
  });

  @override
  Widget build(BuildContext context) {
    final normalized = band.toUpperCase();
    final Color color;
    final Color bg;
    if (normalized == 'OVERDUE') {
      color = AppTheme.danger;
      bg = const Color(0xFFFFEBEE);
    } else if (normalized == 'AGEING') {
      color = const Color(0xFFB26A00);
      bg = const Color(0xFFFFF3E0);
    } else {
      color = AppTheme.mutedText;
      bg = const Color(0xFFF1F4F8);
    }

    String label = normalized;
    if (hours != null) {
      final h = hours!.floor();
      label = h >= 24
          ? '$normalized · ${h ~/ 24}d ${h % 24}h'
          : '$normalized · ${h}h';
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: color,
          fontSize: 11,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}

class ApprovalTimeline extends StatelessWidget {
  final List<Map<String, dynamic>> steps;

  const ApprovalTimeline({super.key, required this.steps});

  @override
  Widget build(BuildContext context) {
    if (steps.isEmpty) {
      return const Text(
        'No approval steps recorded.',
        style: TextStyle(color: AppTheme.mutedText, fontSize: 13),
      );
    }
    return Column(
      children: steps.map((s) {
        final stepNo = s['stepNo'] ?? '?';
        final role = s['roleRequired']?.toString() ?? '';
        final decision = s['decision']?.toString() ?? 'PENDING';
        final assignee = s['approver'] as Map<String, dynamic>? ??
            s['assignee'] as Map<String, dynamic>?;
        final who = assignee?['name']?.toString() ?? '$role Pool';
        final comment = s['comment']?.toString();

        final chip = decision == 'APPROVED'
            ? StatusChip.success(decision)
            : decision == 'REJECTED'
                ? StatusChip.danger(decision)
                : decision == 'SKIPPED'
                    ? StatusChip(
                        label: decision,
                        color: AppTheme.mutedText,
                        background: const Color(0xFFF1F4F8),
                      )
                    : StatusChip.warning(decision);

        return Container(
          margin: const EdgeInsets.only(bottom: 8),
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: AppTheme.background,
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: AppTheme.border),
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Step $stepNo: $role ($who)',
                      style: const TextStyle(
                        fontWeight: FontWeight.w600,
                        fontSize: 13,
                        color: AppTheme.text,
                      ),
                    ),
                    if (comment != null && comment.isNotEmpty) ...[
                      const SizedBox(height: 4),
                      Text(
                        '“$comment”',
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppTheme.mutedText,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(width: 8),
              chip,
            ],
          ),
        );
      }).toList(),
    );
  }
}

class ErrorRetry extends StatelessWidget {
  final String message;
  final VoidCallback onRetry;

  const ErrorRetry({
    super.key,
    required this.message,
    required this.onRetry,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFFFFEBEE),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFFFFCDD2)),
      ),
      child: Column(
        children: [
          Text(
            message,
            style: const TextStyle(color: AppTheme.danger, fontSize: 14),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 8),
          TextButton(onPressed: onRetry, child: const Text('Retry')),
        ],
      ),
    );
  }
}
