'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { EmptyState, ErrorRetry, LoadingSkeleton, PrimaryButton } from '../../components/ui';
import { useAuth } from '../../lib/auth-client';
import { formatIndianDate } from '../../lib/format';

interface HolidayItem {
  id: string;
  date: string;
  name: string;
  locationId: string | null;
  locationName: string | null;
}

export default function HolidaysPage() {
  const { apiFetch } = useAuth();
  const [items, setItems] = useState<HolidayItem[]>([]);
  const [locations, setLocations] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [date, setDate] = useState('');
  const [name, setName] = useState('');
  const [locationId, setLocationId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [hRes, lRes] = await Promise.all([
        apiFetch<{ items: HolidayItem[] }>('/holidays'),
        apiFetch<{ items: { id: string; name: string }[] }>('/locations'),
      ]);
      setItems(hRes.items);
      setLocations(lRes.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load holidays');
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    void load();
  }, [load]);

  const onCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch('/holidays', {
        method: 'POST',
        body: JSON.stringify({
          date,
          name: name.trim(),
          location_id: locationId || null,
        }),
      });
      setDate('');
      setName('');
      setLocationId('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add holiday');
    }
  };

  const onDelete = async (id: string) => {
    try {
      await apiFetch(`/holidays/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove holiday');
    }
  };

  return (
    <AppShell allowedRoles={['HR', 'ADMIN']}>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-[#1B2430]">Holidays</h1>
        {error ? <ErrorRetry message={error} onRetry={load} /> : null}

        <form onSubmit={onCreate} className="grid gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-5 sm:grid-cols-4">
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
          <input type="text" required placeholder="Holiday name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm" />
          <select value={locationId} onChange={(e) => setLocationId(e.target.value)} className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm">
            <option value="">All Locations (Global)</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
          <PrimaryButton type="submit">Add Holiday</PrimaryButton>
        </form>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : items.length === 0 ? (
          <EmptyState title="No holidays configured" description="Add global or location-specific holidays above." />
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E1E6EE] bg-[#F6F8FB] text-xs uppercase text-[#5E6B7A]">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Scope</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((h) => (
                  <tr key={h.id} className="border-b border-[#E1E6EE] last:border-0">
                    <td className="px-4 py-3 font-medium">{formatIndianDate(h.date)}</td>
                    <td className="px-4 py-3">{h.name}</td>
                    <td className="px-4 py-3 text-[#5E6B7A]">{h.locationName ?? 'All Locations'}</td>
                    <td className="px-4 py-3 text-right">
                      <PrimaryButton variant="secondary" onClick={() => void onDelete(h.id)}>
                        Remove
                      </PrimaryButton>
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
