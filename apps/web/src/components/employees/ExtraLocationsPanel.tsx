'use client';

import { useEffect, useState } from 'react';
import { ApiError, useAuth } from '../../lib/auth-client';
import { PrimaryButton } from '../ui';

interface LocItem {
  id: string;
  name: string;
  radiusM: number;
  isActive: boolean;
}

export function ExtraLocationsPanel({
  userId,
  isAdmin,
}: {
  userId: string;
  isAdmin: boolean;
}) {
  const { apiFetch } = useAuth();
  const [allLocs, setAllLocs] = useState<LocItem[]>([]);
  const [primaryId, setPrimaryId] = useState<string>('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const [locsRes, userLocs] = await Promise.all([
          apiFetch<{ items: LocItem[] }>('/locations'),
          apiFetch<{
            primaryLocation: LocItem;
            extraLocations: LocItem[];
          }>(`/users/${userId}/locations`),
        ]);
        setAllLocs(locsRes.items.filter((l) => l.isActive));
        setPrimaryId(userLocs.primaryLocation?.id ?? '');
        setSelectedIds(userLocs.extraLocations.map((l) => l.id));
      } catch (e) {
        setErr(e instanceof ApiError ? e.message : 'Unable to load locations');
      }
    })();
  }, [userId, apiFetch]);

  function toggle(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function save() {
    setSaving(true);
    setErr(null);
    setMsg(null);
    try {
      await apiFetch(`/users/${userId}/locations`, {
        method: 'PUT',
        body: JSON.stringify({ location_ids: selectedIds }),
      });
      setMsg('Extra punch locations updated.');
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  }

  const extraCandidates = allLocs.filter((l) => l.id !== primaryId);

  return (
    <section className="rounded-[12px] border border-[#E1E6EE] bg-white p-6 lg:col-span-2">
      <h2 className="text-base font-semibold text-[#1B2430]">
        Extra Allowed Punch Locations
      </h2>
      <p className="mt-1 text-xs text-[#5E6B7A]">
        Employees may check in/out from their primary location plus any checked locations below.
      </p>
      {err ? <p className="mt-2 text-xs text-[#C62828]">{err}</p> : null}
      {msg ? <p className="mt-2 text-xs text-[#2E7D32]">{msg}</p> : null}
      {extraCandidates.length === 0 ? (
        <p className="mt-3 text-sm text-[#5E6B7A]">
          No additional active locations configured yet.
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-4">
          {extraCandidates.map((loc) => (
            <label
              key={loc.id}
              className="flex items-center gap-2 rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
            >
              <input
                type="checkbox"
                disabled={!isAdmin}
                checked={selectedIds.includes(loc.id)}
                onChange={() => toggle(loc.id)}
              />
              {loc.name} ({loc.radiusM} m)
            </label>
          ))}
        </div>
      )}
      {isAdmin && extraCandidates.length > 0 ? (
        <div className="mt-4">
          <PrimaryButton variant="secondary" disabled={saving} onClick={save}>
            {saving ? 'Saving...' : 'Save Punch Locations'}
          </PrimaryButton>
        </div>
      ) : null}
    </section>
  );
}
