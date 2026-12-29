'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { AppShell } from '../../../components/layout/AppShell';
import { ErrorRetry, LoadingSkeleton, PrimaryButton } from '../../../components/ui';
import { ApiError, useAuth } from '../../../lib/auth-client';

interface DeptItem {
  id: string;
  name: string;
}

export default function DepartmentsSettingsPage() {
  const { apiFetch } = useAuth();
  const [items, setItems] = useState<DeptItem[]>([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: DeptItem[] }>('/departments');
      setItems(res.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load departments');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch('/departments', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim() }),
      });
      setName('');
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create department');
    }
  }

  return (
    <AppShell allowedRoles={['ADMIN']}>
      <div className="space-y-5">
        <h1 className="text-2xl font-semibold text-[#1B2430]">Departments</h1>
        {error ? <ErrorRetry message={error} onRetry={load} /> : null}
        <form
          onSubmit={handleCreate}
          className="flex gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4"
        >
          <input
            required
            placeholder="Department Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
          />
          <PrimaryButton type="submit">Add Department</PrimaryButton>
        </form>
        {loading ? (
          <LoadingSkeleton rows={3} />
        ) : (
          <ul className="divide-y divide-[#E1E6EE] rounded-[12px] border border-[#E1E6EE] bg-white">
            {items.map((d) => (
              <li key={d.id} className="px-4 py-3 text-sm font-medium text-[#1B2430]">
                {d.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppShell>
  );
}
