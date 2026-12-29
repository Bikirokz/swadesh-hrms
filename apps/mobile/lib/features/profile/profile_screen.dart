import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/auth/auth_state.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/common_widgets.dart';

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});

  @override
  ConsumerState<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends ConsumerState<ProfileScreen> {
  Map<String, dynamic>? _profile;
  bool _loading = true;
  String? _error;

  final _ecName = TextEditingController();
  final _ecPhone = TextEditingController();
  final _ecRel = TextEditingController();
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _ecName.dispose();
    _ecPhone.dispose();
    _ecRel.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final resp = await ref.read(dioProvider).get('/api/v1/me');
      final data = resp.data as Map<String, dynamic>;
      _ecName.text = (data['emergencyContactName'] as String?) ?? '';
      _ecPhone.text = (data['emergencyContactPhone'] as String?) ?? '';
      _ecRel.text = (data['emergencyContactRelation'] as String?) ?? '';
      if (mounted) {
        setState(() {
          _profile = data;
          _loading = false;
        });
      }
    } catch (err) {
      if (mounted) {
        setState(() {
          _error = extractDioErrorMessage(err);
          _loading = false;
        });
      }
    }
  }

  Future<void> _saveEmergency() async {
    setState(() => _saving = true);
    try {
      await ref.read(dioProvider).patch(
        '/api/v1/me/profile',
        data: {
          'emergency_contact_name': _ecName.text.trim().isEmpty ? null : _ecName.text.trim(),
          'emergency_contact_phone': _ecPhone.text.trim().isEmpty ? null : _ecPhone.text.trim(),
          'emergency_contact_relation': _ecRel.text.trim().isEmpty ? null : _ecRel.text.trim(),
        },
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Emergency contact updated')),
        );
      }
    } catch (err) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(extractDioErrorMessage(err))),
        );
      }
    } finally {
      if (mounted) setState(() => _saving = false);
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
    final p = _profile!;
    final role = (p['role'] as String?) ?? 'EMPLOYEE';
    final isManager = role == 'MANAGER' || role == 'HR' || role == 'ADMIN';

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        (p['name'] as String?) ?? '',
                        style: const TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                    StatusChip.success((p['status'] as String?) ?? 'ACTIVE'),
                  ],
                ),
                const SizedBox(height: 4),
                Text(
                  '${p['employeeCode']} · $role',
                  style: const TextStyle(color: AppTheme.mutedText),
                ),
                const Divider(height: 24),
                _row('Email', p['email'] as String?),
                _row('Phone', p['phone'] as String?),
                _row('Department', (p['department'] as Map?)?['name'] as String?),
                _row('Designation', p['designation'] as String?),
                _row('Location', (p['primaryLocation'] as Map?)?['name'] as String?),
                _row('Joined', formatIndianDate(p['dateOfJoining'] as String?)),
                _row('Bank Account', p['bankAccountNoMasked'] as String?),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text(
                  'Emergency Contact',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _ecName,
                  decoration: const InputDecoration(
                    labelText: 'Contact Name',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _ecPhone,
                  decoration: const InputDecoration(
                    labelText: 'Contact Phone',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _ecRel,
                  decoration: const InputDecoration(
                    labelText: 'Relationship',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 16),
                PrimaryButton(
                  label: 'Save Emergency Contact',
                  loading: _saving,
                  onPressed: _saveEmergency,
                ),
              ],
            ),
          ),
        ),
        if (isManager) ...[
          const SizedBox(height: 12),
          Card(
            child: ListTile(
              leading: const Icon(Icons.groups_outlined, color: AppTheme.primary),
              title: const Text('My Direct Reports'),
              trailing: const Icon(Icons.chevron_right),
              onTap: () => context.push('/direct-reports'),
            ),
          ),
        ],
        const SizedBox(height: 12),
        Card(
          child: Column(
            children: [
              ListTile(
                leading: const Icon(Icons.receipt_long_outlined, color: AppTheme.primary),
                title: const Text('My Payslips'),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => context.push('/payslips'),
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.lock_outline),
                title: const Text('Change Password'),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => context.push('/change-password'),
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.logout, color: AppTheme.danger),
                title: const Text(
                  'Logout',
                  style: TextStyle(color: AppTheme.danger),
                ),
                onTap: () => ref.read(authControllerProvider.notifier).logout(),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _row(String label, String? value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        children: [
          SizedBox(
            width: 120,
            child: Text(label, style: const TextStyle(color: AppTheme.mutedText)),
          ),
          Expanded(child: Text(value ?? '—')),
        ],
      ),
    );
  }
}
