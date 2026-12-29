'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { AppShell } from '../../../components/layout/AppShell';
import { ErrorRetry, LoadingSkeleton, PrimaryButton, StatusChip } from '../../../components/ui';
import { ApiError, useAuth } from '../../../lib/auth-client';

interface LocationItem {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusM: number;
  isActive: boolean;
}

export default function LocationsSettingsPage() {
  const { apiFetch } = useAuth();
  const [items, setItems] = useState<LocationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    latitude: '22.5726',
    longitude: '88.3639',
    radius_m: '100',
  });

  async function load() {
    setLoading(true);
    try {
      const res = await apiFetch<{ items: LocationItem[] }>('/locations');
      setItems(res.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load locations');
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
      await apiFetch('/locations', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name.trim(),
          latitude: Number(form.latitude),
          longitude: Number(form.longitude),
          radius_m: Number(form.radius_m),
        }),
      });
      setForm({ ...form, name: '' });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to add location');
    }
  }

  return (
    <AppShell allowedRoles={['ADMIN']}>
      <div className="space-y-5">
        <h1 className="text-2xl font-semibold text-[#1B2430]">Office Locations</h1>
        {error ? <ErrorRetry message={error} onRetry={load} /> : null}
        <form
          onSubmit={handleCreate}
          className="grid gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4 sm:grid-cols-5"
        >
          <input
            required
            placeholder="Location Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
          />
          <input
            required
            type="number"
            step="any"
            placeholder="Latitude"
            value={form.latitude}
            onChange={(e) => setForm({ ...form, latitude: e.target.value })}
            className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
          />
          <input
            required
            type="number"
            step="any"
            placeholder="Longitude"
            value={form.longitude}
            onChange={(e) => setForm({ ...form, longitude: e.target.value })}
            className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
          />
          <input
            required
            type="number"
            min="10"
            placeholder="Radius (m)"
            value={form.radius_m}
            onChange={(e) => setForm({ ...form, radius_m: e.target.value })}
            className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
          />
          <PrimaryButton type="submit">Add Location</PrimaryButton>
        </form>

        {loading ? (
          <LoadingSkeleton rows={3} />
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
            <table className="min-w-full divide-y divide-[#E1E6EE] text-left text-sm">
              <thead className="bg-[#F6F8FB] text-xs uppercase text-[#5E6B7A]">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Coordinates</th>
                  <th className="px-4 py-3">Radius</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E6EE]">
                {items.map((loc) => (
                  <tr key={loc.id}>
                    <td className="px-4 py-3 font-medium">{loc.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#5E6B7A]">
                      {loc.latitude}, {loc.longitude}
                    </td>
                    <td className="px-4 py-3">{loc.radiusM} m</td>
                    <td className="px-4 py-3">
                      <StatusChip
                        label={loc.isActive ? 'ACTIVE' : 'INACTIVE'}
                        tone={loc.isActive ? 'success' : 'neutral'}
                      />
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
