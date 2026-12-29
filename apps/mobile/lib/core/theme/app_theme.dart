import 'package:flutter/material.dart';

/// Material 3 theme backed by Section 11 design tokens (packages/shared).
class AppTheme {
  AppTheme._();

  static const Color primary = Color(0xFF1F4EA3);
  static const Color primaryDark = Color(0xFF163A7A);
  static const Color accent = Color(0xFF16A394);
  static const Color success = Color(0xFF2E7D32);
  static const Color warning = Color(0xFFED8B00);
  static const Color danger = Color(0xFFC62828);
  static const Color background = Color(0xFFF6F8FB);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color text = Color(0xFF1B2430);
  static const Color mutedText = Color(0xFF5E6B7A);
  static const Color border = Color(0xFFE1E6EE);

  static ThemeData light() {
    final scheme = ColorScheme.fromSeed(
      seedColor: primary,
      primary: primary,
      secondary: accent,
      error: danger,
      surface: surface,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: background,
      cardTheme: CardTheme(
        color: surface,
        elevation: 1,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
          side: const BorderSide(color: border),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          minimumSize: const Size.fromHeight(48),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(8),
          ),
        ),
      ),
    );
  }
}
