'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '../../../components/layout/AppShell';
import { ErrorRetry, LoadingSkeleton, PrimaryButton } from '../../../components/ui';
import { ApiError, useAuth } from '../../../lib/auth-client';

interface SettingItem {
  key: string;
  value: unknown;
  updatedAt: string;
}

export default function SystemSettingsPage() {
  const { apiFetch } = useAuth();
  const [items, setItems] = useState<SettingItem[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: SettingItem[] }>('/settings');
      setItems(res.items);
      const map: Record<string, string> = {};
      for (const it of res.items) {
        map[it.key] = JSON.stringify(it.value);
      }
      setDrafts(map);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(key: string) {
    setError(null);
    setSavedKey(null);
    try {
      const parsed = JSON.parse(drafts[key]) as unknown;
      await apiFetch('/settings', {
        method: 'PATCH',
        body: JSON.stringify({ settings: { [key]: parsed } }),
      });
      setSavedKey(key);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Value must be valid JSON',
      );
    }
  }

  return (
    <AppShell allowedRoles={['ADMIN']}>
      <div className="space-y-5">
        <h1 className="text-2xl font-semibold text-[#1B2430]">System Settings</h1>
        {error ? <ErrorRetry message={error} onRetry={load} /> : null}
        {savedKey ? (
          <div className="rounded-[8px] border border-[#C8E6C9] bg-[#E8F5E9] px-4 py-2 text-sm text-[#2E7D32]">
            Saved setting: {savedKey}
          </div>
        ) : null}
        {loading ? (
          <LoadingSkeleton rows={6} />
        ) : (
          <div className="divide-y divide-[#E1E6EE] rounded-[12px] border border-[#E1E6EE] bg-white">
            {items.map((it) => (
              <div
                key={it.key}
                className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="font-mono text-xs font-medium text-[#1B2430]">
                  {it.key}
                </span>
                <div className="flex gap-2">
                  <input
                    value={drafts[it.key] ?? ''}
                    onChange={(e) =>
                      setDrafts({ ...drafts, [it.key]: e.target.value })
                    }
                    className="w-64 rounded-[8px] border border-[#E1E6EE] px-3 py-1.5 font-mono text-xs"
                  />
                  <PrimaryButton variant="secondary" onClick={() => save(it.key)}>
                    Save
                  </PrimaryButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
