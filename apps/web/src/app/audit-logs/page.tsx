'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { ErrorRetry, LoadingSkeleton, PrimaryButton, StatusChip } from '../../components/ui';
import { ApiError, useAuth } from '../../lib/auth-client';
import { formatIndianDateTime } from '../../lib/format';

interface AuditRow {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  correlationId: string | null;
  ip: string | null;
  createdAt: string;
  actor: { employeeCode: string; name: string } | null;
}

export default function AuditLogsPage() {
  const { apiFetch } = useAuth();
  const [items, setItems] = useState<AuditRow[]>([]);
  const [actionFilter, setActionFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const qs = actionFilter.trim()
        ? `?action=${encodeURIComponent(actionFilter.trim())}`
        : '';
      const res = await apiFetch<{ items: AuditRow[] }>(`/audit-logs${qs}`);
      setItems(res.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <AppShell allowedRoles={['ADMIN']}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold text-[#1B2430]">Audit Logs</h1>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void load();
            }}
            className="flex gap-2"
          >
            <input
              placeholder="Filter by action (e.g. DOCUMENT_ACCESSED)"
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-72 rounded-[8px] border border-[#E1E6EE] bg-white px-3 py-2 text-sm"
            />
            <PrimaryButton type="submit">Filter</PrimaryButton>
          </form>
        </div>

        {error ? <ErrorRetry message={error} onRetry={load} /> : null}
        {loading ? (
          <LoadingSkeleton rows={6} />
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
            <table className="min-w-full divide-y divide-[#E1E6EE] text-left text-xs">
              <thead className="bg-[#F6F8FB] uppercase text-[#5E6B7A]">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Entity</th>
                  <th className="px-4 py-3">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E6EE]">
                {items.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3 text-[#5E6B7A]">
                      {formatIndianDateTime(row.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      {row.actor
                        ? `${row.actor.name} (${row.actor.employeeCode})`
                        : 'System'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusChip
                        label={row.action}
                        tone={row.action.includes('DENIED') || row.action.includes('LOCKED') || row.action.includes('REUSE') ? 'danger' : 'info'}
                      />
                    </td>
                    <td className="px-4 py-3 font-mono text-[#5E6B7A]">
                      {row.entityType}
                    </td>
                    <td className="px-4 py-3 font-mono text-[#5E6B7A]">
                      {row.ip ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}
