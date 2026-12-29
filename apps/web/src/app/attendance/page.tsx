'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import {
  EmptyState,
  ErrorRetry,
  LoadingSkeleton,
  PrimaryButton,
  StatusChip,
} from '../../components/ui';
import { ApiError, useAuth } from '../../lib/auth-client';
import { formatIndianDate, formatIndianDateTime } from '../../lib/format';

interface AllowedLoc {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusM: number;
}

interface AttendanceRecord {
  id: string;
  date: string;
  checkInAt: string | null;
  checkInLocationName: string | null;
  checkInDistanceM: number | null;
  checkOutAt: string | null;
  checkOutLocationName: string | null;
  checkOutDistanceM: number | null;
  status: string;
  workedMinutes: number;
  missedCheckOut: boolean;
  workedOnNonWorkingDay: boolean;
  source: string;
}

interface TodayData {
  date: string;
  webAttendanceAllowed: boolean;
  consentRequired: boolean;
  maxAccuracyM: number;
  allowedLocations: AllowedLoc[];
  record: AttendanceRecord | null;
}

interface SummaryData {
  month: string;
  asOf: string;
  present: number;
  halfDay: number;
  absent: number;
  leave: number;
  weekoff: number;
  holiday: number;
  totalWorkedHours: number;
  attendancePct: number;
}

function statusTone(status: string): 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'neutral' {
  switch (status) {
    case 'PRESENT': return 'success';
    case 'HALF_DAY': return 'warning';
    case 'ABSENT': return 'danger';
    case 'LEAVE': return 'info';
    case 'WEEKOFF': return 'purple';
    default: return 'neutral';
  }
}

function formatTime12(iso: string | null): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function getWeekBounds(dateStr: string): { from: string; to: string } {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  const day = d.getUTCDay(); // 0=Sun..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  const mon = new Date(d);
  mon.setUTCDate(d.getUTCDate() + diffToMon);
  const sun = new Date(mon);
  sun.setUTCDate(mon.getUTCDate() + 6);
  return {
    from: mon.toISOString().slice(0, 10),
    to: sun.toISOString().slice(0, 10),
  };
}

function getMonthBounds(month: string): { from: string; to: string } {
  const [y, m] = month.split('-').map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return {
    from: `${month}-01`,
    to: `${month}-${String(last).padStart(2, '0')}`,
  };
}

export default function AttendancePage() {
  const { apiFetch } = useAuth();
  const [today, setToday] = useState<TodayData | null>(null);
  const [mode, setMode] = useState<'week' | 'month'>('month');
  const [month, setMonth] = useState(currentMonth);
  const [rows, setRows] = useState<AttendanceRecord[]>([]);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [selected, setSelected] = useState<AttendanceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [punching, setPunching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const t = await apiFetch<TodayData>('/attendance/today');
      setToday(t);
      const bounds = mode === 'week' ? getWeekBounds(t.date) : getMonthBounds(month);
      const [list, sum] = await Promise.all([
        apiFetch<{ items: AttendanceRecord[] }>(
          `/attendance?from=${bounds.from}&to=${bounds.to}`,
        ),
        apiFetch<SummaryData>(`/attendance/summary?month=${month}`),
      ]);
      setRows(list.items);
      setSummary(sum);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load attendance');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
  }, [mode, month]);

  async function performPunch(kind: 'check-in' | 'check-out') {
    setError(null);
    setMessage(null);
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      return;
    }
    setPunching(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const rec = await apiFetch<AttendanceRecord>(`/attendance/${kind}`, {
            method: 'POST',
            body: JSON.stringify({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracy_m: pos.coords.accuracy,
              captured_at: new Date(pos.timestamp).toISOString(),
              is_mock: false,
              source: 'WEB',
            }),
          });
          setMessage(
            kind === 'check-in'
              ? `Checked in at ${formatTime12(rec.checkInAt)} (${rec.checkInLocationName ?? 'Verified'}).`
              : `Checked out at ${formatTime12(rec.checkOutAt)} (${rec.workedMinutes} mins worked).`,
          );
          await loadAll();
        } catch (err) {
          setError(err instanceof ApiError ? err.message : 'Punch failed');
        } finally {
          setPunching(false);
        }
      },
      (geoErr) => {
        setPunching(false);
        setError(`Location access required: ${geoErr.message}`);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }

  const canCheckIn =
    Boolean(today?.webAttendanceAllowed) &&
    !today?.consentRequired &&
    !today?.record?.checkInAt;
  const canCheckOut =
    Boolean(today?.webAttendanceAllowed) &&
    !today?.consentRequired &&
    Boolean(today?.record?.checkInAt) &&
    !today?.record?.checkOutAt;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B2430]">Attendance</h1>
            <p className="text-sm text-[#5E6B7A]">
              Location-verified check-in and check-out (server time authoritative).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="rounded-[8px] border border-[#E1E6EE] bg-white px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => setMode('week')}
              className={`rounded-[8px] border px-3 py-2 text-sm font-medium ${
                mode === 'week'
                  ? 'border-[#1F4EA3] bg-[#E8EEF8] text-[#1F4EA3]'
                  : 'border-[#E1E6EE] bg-white text-[#5E6B7A]'
              }`}
            >
              Week
            </button>
            <button
              type="button"
              onClick={() => setMode('month')}
              className={`rounded-[8px] border px-3 py-2 text-sm font-medium ${
                mode === 'month'
                  ? 'border-[#1F4EA3] bg-[#E8EEF8] text-[#1F4EA3]'
                  : 'border-[#E1E6EE] bg-white text-[#5E6B7A]'
              }`}
            >
              Month
            </button>
          </div>
        </div>

        {error ? <ErrorRetry message={error} onRetry={loadAll} /> : null}
        {message ? (
          <div className="rounded-[8px] border border-[#C8E6C9] bg-[#E8F5E9] px-4 py-2.5 text-sm text-[#2E7D32]">
            {message}
          </div>
        ) : null}

        {today ? (
          <section className="flex flex-col justify-between gap-4 rounded-[12px] border border-[#E1E6EE] bg-white p-6 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-[#1B2430]">
                  Today — {formatIndianDate(today.date)}
                </h2>
                {today.record ? (
                  <StatusChip
                    label={today.record.status}
                    tone={statusTone(today.record.status)}
                  />
                ) : (
                  <StatusChip label="Not checked in" tone="neutral" />
                )}
              </div>
              <p className="text-sm text-[#5E6B7A]">
                Check-in: {formatTime12(today.record?.checkInAt ?? null)} · Check-out:{' '}
                {formatTime12(today.record?.checkOutAt ?? null)}
              </p>
              {today.allowedLocations.length > 0 ? (
                <p className="text-xs text-[#16A394]">
                  Allowed location(s):{' '}
                  {today.allowedLocations
                    .map((l) => `${l.name} (${l.radiusM} m)`)
                    .join(', ')}
                </p>
              ) : null}
              {!today.webAttendanceAllowed ? (
                <p className="text-xs text-[#C62828]">
                  Web attendance is disabled by administrator settings.
                </p>
              ) : null}
            </div>
            <div className="flex gap-2">
              {canCheckIn ? (
                <PrimaryButton
                  disabled={punching}
                  onClick={() => performPunch('check-in')}
                >
                  {punching ? 'Verifying GPS...' : 'Check In'}
                </PrimaryButton>
              ) : null}
              {canCheckOut ? (
                <PrimaryButton
                  disabled={punching}
                  onClick={() => performPunch('check-out')}
                >
                  {punching ? 'Verifying GPS...' : 'Check Out'}
                </PrimaryButton>
              ) : null}
            </div>
          </section>
        ) : null}

        {summary ? (
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {[
              { label: 'Present', value: summary.present, color: 'text-[#2E7D32]' },
              { label: 'Half-day', value: summary.halfDay, color: 'text-[#B26A00]' },
              { label: 'Absent', value: summary.absent, color: 'text-[#C62828]' },
              { label: 'Leave', value: summary.leave, color: 'text-[#1F4EA3]' },
              { label: 'Week-off', value: summary.weekoff, color: 'text-[#6A4FB3]' },
              { label: 'Holiday', value: summary.holiday, color: 'text-[#5E6B7A]' },
              { label: 'Hours', value: summary.totalWorkedHours, color: 'text-[#1B2430]' },
              { label: 'Attendance %', value: `${summary.attendancePct}%`, color: 'text-[#1F4EA3]' },
            ].map((tile) => (
              <div
                key={tile.label}
                className="rounded-[12px] border border-[#E1E6EE] bg-white p-3 text-center"
              >
                <p className="text-xs text-[#5E6B7A]">{tile.label}</p>
                <p className={`mt-1 text-xl font-semibold ${tile.color}`}>
                  {tile.value}
                </p>
              </div>
            ))}
          </section>
        ) : null}

        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : rows.length === 0 ? (
          <EmptyState
            title="No attendance records"
            description="Records for the selected period will appear here."
          />
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
            <table className="min-w-full divide-y divide-[#E1E6EE] text-left text-sm">
              <thead className="bg-[#F6F8FB] text-xs uppercase text-[#5E6B7A]">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Check-in</th>
                  <th className="px-4 py-3">Check-out</th>
                  <th className="px-4 py-3">Worked</th>
                  <th className="px-4 py-3">Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E6EE]">
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setSelected(r)}
                    className="cursor-pointer hover:bg-[#F6F8FB]"
                  >
                    <td className="px-4 py-3 font-medium">
                      {formatIndianDate(r.date)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <StatusChip label={r.status} tone={statusTone(r.status)} />
                        {r.missedCheckOut ? (
                          <StatusChip label="Missed Out" tone="warning" />
                        ) : null}
                        {r.workedOnNonWorkingDay ? (
                          <StatusChip label="Off-day punch" tone="purple" />
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">{formatTime12(r.checkInAt)}</td>
                    <td className="px-4 py-3">{formatTime12(r.checkOutAt)}</td>
                    <td className="px-4 py-3">
                      {(r.workedMinutes / 60).toFixed(2)} hrs
                    </td>
                    <td className="px-4 py-3 text-[#5E6B7A]">
                      {r.checkInLocationName ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-[12px] bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-[#1B2430]">
              {formatIndianDate(selected.date)}
            </h3>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#5E6B7A]">Status</dt>
                <dd><StatusChip label={selected.status} tone={statusTone(selected.status)} /></dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#5E6B7A]">Check-in</dt>
                <dd>{formatIndianDateTime(selected.checkInAt)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#5E6B7A]">Check-out</dt>
                <dd>{formatIndianDateTime(selected.checkOutAt)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#5E6B7A]">Worked</dt>
                <dd>{selected.workedMinutes} mins</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#5E6B7A]">Check-in Location</dt>
                <dd>
                  {selected.checkInLocationName ?? '—'}
                  {selected.checkInDistanceM !== null
                    ? ` (${selected.checkInDistanceM} m)`
                    : ''}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#5E6B7A]">Source</dt>
                <dd>{selected.source}</dd>
              </div>
            </dl>
            <div className="mt-6 flex justify-end">
              <PrimaryButton variant="secondary" onClick={() => setSelected(null)}>
                Close
              </PrimaryButton>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
