import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/auth/auth_state.dart';
import '../approvals/approvals_screen.dart';
import '../attendance/attendance_screen.dart';
import '../leave/leave_screen.dart';
import '../profile/profile_screen.dart';
import '../requests/requests_hub_screen.dart';
import 'home_screen.dart';

class MainShell extends ConsumerStatefulWidget {
  const MainShell({super.key});

  @override
  ConsumerState<MainShell> createState() => _MainShellState();
}

class _MainShellState extends ConsumerState<MainShell> {
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final user = ref.watch(authControllerProvider).user;
    final showApprovals = user?.isApprover ?? false;

    final tabs = <({NavigationDestination dest, Widget body})>[
      (
        dest: const NavigationDestination(
          icon: Icon(Icons.home_outlined),
          selectedIcon: Icon(Icons.home),
          label: 'Home',
        ),
        body: const HomeScreen(),
      ),
      (
        dest: const NavigationDestination(
          icon: Icon(Icons.fingerprint),
          label: 'Attendance',
        ),
        body: const AttendanceScreen(),
      ),
      (
        dest: const NavigationDestination(
          icon: Icon(Icons.event_available_outlined),
          label: 'Leave',
        ),
        body: const LeaveScreen(),
      ),
      (
        dest: const NavigationDestination(
          icon: Icon(Icons.receipt_long_outlined),
          label: 'Requests',
        ),
        body: const RequestsHubScreen(),
      ),
      if (showApprovals)
        (
          dest: const NavigationDestination(
            icon: Icon(Icons.approval_outlined),
            label: 'Approvals',
          ),
          body: const ApprovalsScreen(),
        ),
      (
        dest: const NavigationDestination(
          icon: Icon(Icons.person_outline),
          selectedIcon: Icon(Icons.person),
          label: 'Profile',
        ),
        body: const ProfileScreen(),
      ),
    ];

    final safeIdx = _index < tabs.length ? _index : 0;

    return Scaffold(
      appBar: AppBar(title: Text(tabs[safeIdx].dest.label)),
      body: tabs[safeIdx].body,
      bottomNavigationBar: NavigationBar(
        selectedIndex: safeIdx,
        onDestinationSelected: (i) => setState(() => _index = i),
        destinations: tabs.map((t) => t.dest).toList(),
      ),
    );
  }
}
