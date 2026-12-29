'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import {
  EmptyState,
  ErrorRetry,
  LoadingSkeleton,
  PrimaryButton,
  StatusChip,
} from '../../components/ui';
import { ApiError, useAuth } from '../../lib/auth-client';
import { formatIndianDate } from '../../lib/format';

interface NamedItem {
  id: string;
  name: string;
}

interface UserRow {
  id: string;
  employeeCode: string;
  name: string;
  email: string | null;
  role: string;
  status: string;
  firstLoginPending: boolean;
  dateOfJoining: string | null;
  department: NamedItem | null;
  primaryLocation: NamedItem | null;
}

export default function EmployeesPage() {
  const { apiFetch, user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [items, setItems] = useState<UserRow[]>([]);
  const [departments, setDepartments] = useState<NamedItem[]>([]);
  const [locations, setLocations] = useState<NamedItem[]>([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [locFilter, setLocFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tempPasswordModal, setTempPasswordModal] = useState<{
    code: string;
    password: string;
  } | null>(null);
  const [form, setForm] = useState({
    employee_code: '',
    name: '',
    email: '',
    phone: '',
    role: 'EMPLOYEE',
    department_id: '',
    primary_location_id: '',
    designation: '',
    date_of_joining: new Date().toISOString().slice(0, 10),
    send_credentials: false,
  });
  const [creating, setCreating] = useState(false);

  async function loadFilters() {
    const [d, l] = await Promise.all([
      apiFetch<{ items: NamedItem[] }>('/departments'),
      apiFetch<{ items: NamedItem[] }>('/locations'),
    ]);
    setDepartments(d.items);
    setLocations(l.items);
    setForm((prev) => ({
      ...prev,
      department_id: prev.department_id || d.items[0]?.id || '',
      primary_location_id: prev.primary_location_id || l.items[0]?.id || '',
    }));
  }

  async function loadUsers() {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (statusFilter) params.set('status', statusFilter);
      if (deptFilter) params.set('department_id', deptFilter);
      if (locFilter) params.set('location_id', locFilter);
      const data = await apiFetch<{ items: UserRow[] }>(`/users?${params.toString()}`);
      setItems(data.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadFilters().catch(() => undefined);
    void loadUsers();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const res = await apiFetch<{
        user: UserRow;
        temporaryPassword: string;
      }>('/users', {
        method: 'POST',
        body: JSON.stringify({
          employee_code: form.employee_code.trim().toUpperCase(),
          name: form.name.trim(),
          email: form.email.trim() || undefined,
          phone: form.phone.trim() || undefined,
          role: form.role,
          department_id: form.department_id,
          primary_location_id: form.primary_location_id,
          designation: form.designation.trim() || undefined,
          date_of_joining: form.date_of_joining,
          send_credentials: form.send_credentials,
        }),
      });
      setDrawerOpen(false);
      setTempPasswordModal({
        code: res.user.employeeCode,
        password: res.temporaryPassword,
      });
      setForm((prev) => ({
        ...prev,
        employee_code: '',
        name: '',
        email: '',
        phone: '',
        designation: '',
      }));
      await loadUsers();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create employee');
    } finally {
      setCreating(false);
    }
  }

  return (
    <AppShell allowedRoles={['ADMIN', 'HR']}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B2430]">Employees</h1>
            <p className="text-sm text-[#5E6B7A]">
              Manage employee directory, onboarding status, and documents.
            </p>
          </div>
          {isAdmin ? (
            <div className="flex gap-2">
              <Link
                href="/employees/import"
                className="inline-flex min-h-[42px] items-center rounded-[8px] border border-[#E1E6EE] bg-white px-4 text-sm font-medium text-[#1B2430] hover:bg-[#F6F8FB]"
              >
                Import CSV
              </Link>
              <PrimaryButton onClick={() => setDrawerOpen(true)}>
                Add Employee
              </PrimaryButton>
            </div>
          ) : null}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadUsers();
          }}
          className="grid gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-4 sm:grid-cols-5"
        >
          <input
            type="text"
            placeholder="Search code, name, email..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
          >
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={locFilter}
            onChange={(e) => setLocFilter(e.target.value)}
            className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
          >
            <option value="">All Locations</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
          <PrimaryButton type="submit">Apply Filters</PrimaryButton>
        </form>

        {error ? <ErrorRetry message={error} onRetry={loadUsers} /> : null}

        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No employees found"
            description="Adjust your filters or add a new employee."
          />
        ) : (
          <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
            <table className="min-w-full divide-y divide-[#E1E6EE] text-left text-sm">
              <thead className="bg-[#F6F8FB] text-xs uppercase text-[#5E6B7A]">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E6EE]">
                {items.map((emp) => (
                  <tr key={emp.id} className="hover:bg-[#F6F8FB]">
                    <td className="px-4 py-3 font-medium text-[#1F4EA3]">
                      <Link href={`/employees/${emp.id}`} className="hover:underline">
                        {emp.employeeCode}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/employees/${emp.id}`} className="font-medium text-[#1B2430] hover:underline">
                        {emp.name}
                      </Link>
                      {emp.firstLoginPending ? (
                        <div className="mt-0.5">
                          <StatusChip label="First login pending" tone="warning" />
                        </div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <StatusChip label={emp.role} tone="info" />
                    </td>
                    <td className="px-4 py-3 text-[#5E6B7A]">
                      {emp.department?.name ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-[#5E6B7A]">
                      {emp.primaryLocation?.name ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-[#5E6B7A]">
                      {formatIndianDate(emp.dateOfJoining)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusChip
                        label={emp.status}
                        tone={emp.status === 'ACTIVE' ? 'success' : 'neutral'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#1B2430]">Add Employee</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="text-sm text-[#5E6B7A] hover:text-[#1B2430]"
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-5 space-y-3">
              <input
                required
                placeholder="Employee Code (e.g. EMP001)"
                value={form.employee_code}
                onChange={(e) => setForm({ ...form, employee_code: e.target.value })}
                className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              />
              <input
                type="email"
                placeholder="Email (optional)"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              />
              <input
                placeholder="Phone (+91...)"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              />
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              >
                <option value="EMPLOYEE">EMPLOYEE</option>
                <option value="MANAGER">MANAGER</option>
                <option value="HR">HR</option>
                <option value="ADMIN">ADMIN</option>
              </select>
              <select
                required
                value={form.department_id}
                onChange={(e) => setForm({ ...form, department_id: e.target.value })}
                className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <select
                required
                value={form.primary_location_id}
                onChange={(e) =>
                  setForm({ ...form, primary_location_id: e.target.value })
                }
                className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              >
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
              <input
                placeholder="Designation"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              />
              <input
                type="date"
                required
                value={form.date_of_joining}
                onChange={(e) =>
                  setForm({ ...form, date_of_joining: e.target.value })
                }
                className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
              />
              <label className="flex items-center gap-2 text-sm text-[#1B2430]">
                <input
                  type="checkbox"
                  checked={form.send_credentials}
                  onChange={(e) =>
                    setForm({ ...form, send_credentials: e.target.checked })
                  }
                />
                Send temporary password via Email/SMS
              </label>
              <PrimaryButton type="submit" disabled={creating} className="w-full">
                {creating ? 'Creating...' : 'Create Employee'}
              </PrimaryButton>
            </form>
          </div>
        </div>
      ) : null}

      {tempPasswordModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-[12px] bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-[#1B2430]">
              Employee Created — Save Password Now
            </h3>
            <p className="mt-2 text-sm text-[#5E6B7A]">
              This temporary password is shown only once and is never logged.
            </p>
            <div className="mt-4 rounded-[8px] border border-[#E1E6EE] bg-[#F6F8FB] p-3 font-mono text-sm">
              <div>Code: {tempPasswordModal.code}</div>
              <div>Password: {tempPasswordModal.password}</div>
            </div>
            <div className="mt-4 flex justify-end">
              <PrimaryButton onClick={() => setTempPasswordModal(null)}>
                Done
              </PrimaryButton>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
