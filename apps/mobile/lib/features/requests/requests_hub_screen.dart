import 'package:flutter/material.dart';
import '../corrections/corrections_screen.dart';
import '../reimbursements/reimbursements_screen.dart';
import '../weekoff/weekoff_screen.dart';

class RequestsHubScreen extends StatefulWidget {
  const RequestsHubScreen({super.key});

  @override
  State<RequestsHubScreen> createState() => _RequestsHubScreenState();
}

class _RequestsHubScreenState extends State<RequestsHubScreen> {
  int _selected = 0;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
          child: SizedBox(
            width: double.infinity,
            child: SegmentedButton<int>(
              segments: const [
                ButtonSegment(value: 0, label: Text('Corrections')),
                ButtonSegment(value: 1, label: Text('Week-off')),
                ButtonSegment(value: 2, label: Text('Claims')),
              ],
              selected: {_selected},
              onSelectionChanged: (s) => setState(() => _selected = s.first),
            ),
          ),
        ),
        Expanded(
          child: _selected == 0
              ? const CorrectionsScreen()
              : _selected == 1
                  ? const WeekoffScreen()
                  : const ReimbursementsScreen(),
        ),
      ],
    );
  }
}
