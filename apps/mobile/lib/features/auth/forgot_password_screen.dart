import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/auth/auth_state.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/common_widgets.dart';

class ForgotPasswordScreen extends ConsumerStatefulWidget {
  const ForgotPasswordScreen({super.key});

  @override
  ConsumerState<ForgotPasswordScreen> createState() =>
      _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends ConsumerState<ForgotPasswordScreen> {
  final _codeCtrl = TextEditingController();
  final _otpCtrl = TextEditingController();
  final _newPassCtrl = TextEditingController();
  int _step = 0; // 0=request, 1=verify, 2=reset, 3=done
  String? _resetToken;
  String? _message;
  String? _error;
  bool _busy = false;

  @override
  void dispose() {
    _codeCtrl.dispose();
    _otpCtrl.dispose();
    _newPassCtrl.dispose();
    super.dispose();
  }

  Future<void> _requestOtp() async {
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      final resp = await ref.read(dioProvider).post(
        '/api/v1/auth/forgot-password',
        data: {'employee_code': _codeCtrl.text.trim().toUpperCase()},
      );
      setState(() {
        _message = (resp.data as Map)['message'] as String?;
        _step = 1;
      });
    } catch (err) {
      setState(() => _error = extractDioErrorMessage(err));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _verifyOtp() async {
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      final resp = await ref.read(dioProvider).post(
        '/api/v1/auth/verify-otp',
        data: {
          'employee_code': _codeCtrl.text.trim().toUpperCase(),
          'otp': _otpCtrl.text.trim(),
        },
      );
      setState(() {
        _resetToken = (resp.data as Map)['resetToken'] as String;
        _step = 2;
      });
    } catch (err) {
      setState(() => _error = extractDioErrorMessage(err));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _resetPassword() async {
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      final resp = await ref.read(dioProvider).post(
        '/api/v1/auth/reset-password',
        data: {
          'reset_token': _resetToken,
          'new_password': _newPassCtrl.text,
        },
      );
      setState(() {
        _message = (resp.data as Map)['message'] as String?;
        _step = 3;
      });
    } catch (err) {
      setState(() => _error = extractDioErrorMessage(err));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Reset Password')),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (_message != null) ...[
                    Text(_message!, style: const TextStyle(color: AppTheme.success)),
                    const SizedBox(height: 12),
                  ],
                  if (_error != null) ...[
                    Text(_error!, style: const TextStyle(color: AppTheme.danger)),
                    const SizedBox(height: 12),
                  ],
                  if (_step == 0) ...[
                    TextField(
                      controller: _codeCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Employee Code',
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 16),
                    PrimaryButton(
                      label: 'Send OTP',
                      loading: _busy,
                      onPressed: _requestOtp,
                    ),
                  ] else if (_step == 1) ...[
                    TextField(
                      controller: _otpCtrl,
                      keyboardType: TextInputType.number,
                      maxLength: 6,
                      decoration: const InputDecoration(
                        labelText: '6-digit OTP',
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 16),
                    PrimaryButton(
                      label: 'Verify OTP',
                      loading: _busy,
                      onPressed: _verifyOtp,
                    ),
                  ] else if (_step == 2) ...[
                    TextField(
                      controller: _newPassCtrl,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'New Password',
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 16),
                    PrimaryButton(
                      label: 'Reset Password',
                      loading: _busy,
                      onPressed: _resetPassword,
                    ),
                  ] else ...[
                    PrimaryButton(
                      label: 'Back to Sign In',
                      onPressed: () => context.go('/login'),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
