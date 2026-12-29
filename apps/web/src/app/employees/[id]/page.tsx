'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { AppShell } from '../../../components/layout/AppShell';
import { ExtraLocationsPanel } from '../../../components/employees/ExtraLocationsPanel';
import {
  ConfirmDialog,
  EmptyState,
  ErrorRetry,
  LoadingSkeleton,
  PrimaryButton,
  StatusChip,
} from '../../../components/ui';
import { ApiError, useAuth } from '../../../lib/auth-client';
import {
  formatFileSize,
  formatIndianDate,
  formatIndianDateTime,
} from '../../../lib/format';

interface EmployeeDetail {
  id: string;
  employeeCode: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: string;
  status: string;
  designation: string | null;
  dateOfJoining: string | null;
  dateOfExit: string | null;
  exitReason: string | null;
  firstLoginPending: boolean;
  department: { id: string; name: string } | null;
  primaryLocation: { id: string; name: string } | null;
  bankAccountNoMasked: string | null;
  bankIfsc: string | null;
  bankAccountName: string | null;
  bankDetailsUpdatedAt: string | null;
}

interface DocRow {
  id: string;
  category: string;
  documentName: string;
  description: string | null;
  originalFilename: string | null;
  mime: string;
  size: number;
  createdAt: string;
}

const CATEGORIES = [
  'IDENTITY',
  'ADDRESS_PROOF',
  'EDUCATIONAL_CERTIFICATE',
  'EMPLOYMENT_AGREEMENT',
  'JOINING_DOCUMENT',
  'OTHER',
];

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { apiFetch, user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [tab, setTab] = useState<'profile' | 'documents'>('profile');
  const [emp, setEmp] = useState<EmployeeDetail | null>(null);
  const [docs, setDocs] = useState<DocRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [bankNo, setBankNo] = useState('');
  const [bankIfsc, setBankIfsc] = useState('');
  const [bankName, setBankName] = useState('');

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [docCategory, setDocCategory] = useState('IDENTITY');
  const [docName, setDocName] = useState('');
  const [docDesc, setDocDesc] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [deleteDocId, setDeleteDocId] = useState<string | null>(null);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const [confirmDeleteUser, setConfirmDeleteUser] = useState(false);
  const [resetTempPass, setResetTempPass] = useState<string | null>(null);

  async function loadEmployee() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<EmployeeDetail>(`/users/${id}`);
      setEmp(data);
      setBankIfsc(data.bankIfsc ?? '');
      setBankName(data.bankAccountName ?? '');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load employee');
    } finally {
      setLoading(false);
    }
  }

  async function loadDocs() {
    try {
      const data = await apiFetch<{ items: DocRow[] }>(`/users/${id}/documents`);
      setDocs(data.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load documents');
    }
  }

  useEffect(() => {
    void loadEmployee();
  }, [id]);

  useEffect(() => {
    if (tab === 'documents') {
      void loadDocs();
    }
  }, [tab, id]);

  async function handleBankSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const updated = await apiFetch<EmployeeDetail>(`/users/${id}/bank-details`, {
        method: 'PATCH',
        body: JSON.stringify({
          bank_account_no: bankNo.trim(),
          bank_ifsc: bankIfsc.trim().toUpperCase(),
          bank_account_name: bankName.trim(),
        }),
      });
      setEmp(updated);
      setBankNo('');
      setMessage('Bank details saved securely (encrypted at rest).');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Bank update failed');
    }
  }

  async function handleUploadDoc(e: FormEvent) {
    e.preventDefault();
    if (!uploadFile) return;
    setError(null);
    setMessage(null);
    const fd = new FormData();
    fd.append('file', uploadFile);
    fd.append('category', docCategory);
    fd.append('document_name', docName.trim());
    if (docDesc.trim()) fd.append('description', docDesc.trim());
    try {
      await apiFetch(`/users/${id}/documents`, { method: 'POST', body: fd });
      setUploadFile(null);
      setDocName('');
      setDocDesc('');
      setMessage('Document uploaded.');
      await loadDocs();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Upload failed');
    }
  }

  async function openDocument(docId: string, disposition: 'inline' | 'attachment') {
    setError(null);
    try {
      const res = await apiFetch<{ url: string }>(
        `/users/${id}/documents/${docId}/download?disposition=${disposition}`,
      );
      window.open(res.url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to open document');
    }
  }

  const filteredDocs = catFilter
    ? docs.filter((d) => d.category === catFilter)
    : docs;

  return (
    <AppShell allowedRoles={['ADMIN', 'HR']}>
      <div className="space-y-5">
        {loading ? (
          <LoadingSkeleton rows={6} />
        ) : emp ? (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold text-[#1B2430]">{emp.name}</h1>
                <p className="text-sm text-[#5E6B7A]">
                  {emp.employeeCode} · {emp.department?.name ?? '—'} ·{' '}
                  {emp.primaryLocation?.name ?? '—'}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <StatusChip
                    label={emp.status}
                    tone={emp.status === 'ACTIVE' ? 'success' : 'neutral'}
                  />
                  <StatusChip label={emp.role} tone="info" />
                  {emp.firstLoginPending ? (
                    <StatusChip label="First login pending" tone="warning" />
                  ) : null}
                </div>
              </div>
              {isAdmin ? (
                <div className="flex flex-wrap gap-2">
                  <PrimaryButton
                    variant="secondary"
                    onClick={async () => {
                      try {
                        const res = await apiFetch<{ temporaryPassword: string }>(
                          `/users/${id}/reset-password`,
                          { method: 'POST', body: JSON.stringify({}) },
                        );
                        setResetTempPass(res.temporaryPassword);
                      } catch (err) {
                        setError(err instanceof ApiError ? err.message : 'Reset failed');
                      }
                    }}
                  >
                    Reset Password
                  </PrimaryButton>
                  {emp.status === 'ACTIVE' ? (
                    <PrimaryButton
                      variant="danger"
                      onClick={() => setConfirmDeactivate(true)}
                    >
                      Deactivate
                    </PrimaryButton>
                  ) : (
                    <PrimaryButton
                      onClick={async () => {
                        try {
                          const updated = await apiFetch<EmployeeDetail>(
                            `/users/${id}/activate`,
                            { method: 'POST' },
                          );
                          setEmp(updated);
                          setMessage('Employee activated.');
                        } catch (err) {
                          setError(err instanceof ApiError ? err.message : 'Activation failed');
                        }
                      }}
                    >
                      Activate
                    </PrimaryButton>
                  )}
                  <PrimaryButton
                    variant="danger"
                    onClick={() => setConfirmDeleteUser(true)}
                  >
                    Delete
                  </PrimaryButton>
                </div>
              ) : null}
            </div>

            {error ? <ErrorRetry message={error} /> : null}
            {message ? (
              <div className="rounded-[8px] border border-[#C8E6C9] bg-[#E8F5E9] px-4 py-2.5 text-sm text-[#2E7D32]">
                {message}
              </div>
            ) : null}

            <div className="flex gap-2 border-b border-[#E1E6EE]">
              <button
                type="button"
                onClick={() => setTab('profile')}
                className={`border-b-2 px-4 py-2.5 text-sm font-medium ${
                  tab === 'profile'
                    ? 'border-[#1F4EA3] text-[#1F4EA3]'
                    : 'border-transparent text-[#5E6B7A]'
                }`}
              >
                Profile
              </button>
              <button
                type="button"
                onClick={() => setTab('documents')}
                className={`border-b-2 px-4 py-2.5 text-sm font-medium ${
                  tab === 'documents'
                    ? 'border-[#1F4EA3] text-[#1F4EA3]'
                    : 'border-transparent text-[#5E6B7A]'
                }`}
              >
                Documents
              </button>
            </div>

            {tab === 'profile' ? (
              <div className="grid gap-6 lg:grid-cols-2">
                <section className="rounded-[12px] border border-[#E1E6EE] bg-white p-6">
                  <h2 className="text-base font-semibold text-[#1B2430]">
                    Employee Summary
                  </h2>
                  <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <dt className="text-[#5E6B7A]">Email</dt>
                      <dd>{emp.email ?? '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-[#5E6B7A]">Phone</dt>
                      <dd>{emp.phone ?? '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-[#5E6B7A]">Designation</dt>
                      <dd>{emp.designation ?? '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-[#5E6B7A]">Date of Joining</dt>
                      <dd>{formatIndianDate(emp.dateOfJoining)}</dd>
                    </div>
                    <div>
                      <dt className="text-[#5E6B7A]">Date of Exit</dt>
                      <dd>{formatIndianDate(emp.dateOfExit)}</dd>
                    </div>
                    <div>
                      <dt className="text-[#5E6B7A]">Exit Reason</dt>
                      <dd>{emp.exitReason ?? '—'}</dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-[12px] border border-[#E1E6EE] bg-white p-6">
                  <h2 className="text-base font-semibold text-[#1B2430]">
                    Bank Details (Encrypted)
                  </h2>
                  <p className="mt-1 text-xs text-[#5E6B7A]">
                    Current account: {emp.bankAccountNoMasked ?? 'Not set'} · Updated:{' '}
                    {formatIndianDateTime(emp.bankDetailsUpdatedAt)}
                  </p>
                  <form onSubmit={handleBankSave} className="mt-4 space-y-3">
                    <input
                      required
                      placeholder="Account Number (6–22 digits)"
                      value={bankNo}
                      onChange={(e) => setBankNo(e.target.value)}
                      className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                    />
                    <input
                      required
                      placeholder="IFSC Code (e.g. HDFC0001234)"
                      value={bankIfsc}
                      onChange={(e) => setBankIfsc(e.target.value)}
                      className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm uppercase"
                    />
                    <input
                      required
                      placeholder="Account Holder Name"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                    />
                    <PrimaryButton type="submit">Update Bank Details</PrimaryButton>
                  </form>
                </section>

                <ExtraLocationsPanel userId={id} isAdmin={isAdmin} />
              </div>
            ) : (
              <div className="space-y-5">
                <form
                  onSubmit={handleUploadDoc}
                  className="grid gap-3 rounded-[12px] border border-[#E1E6EE] bg-white p-5 sm:grid-cols-2"
                >
                  <select
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value)}
                    className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    placeholder="Document Name"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Description (optional)"
                    value={docDesc}
                    onChange={(e) => setDocDesc(e.target.value)}
                    className="rounded-[8px] border border-[#E1E6EE] px-3 py-2 text-sm"
                  />
                  <input
                    type="file"
                    required
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                    className="rounded-[8px] border border-[#E1E6EE] px-3 py-1.5 text-sm"
                  />
                  <div className="sm:col-span-2">
                    <PrimaryButton type="submit">
                      Upload Document (PDF/JPG/PNG, max 5 MB)
                    </PrimaryButton>
                  </div>
                </form>

                <div className="flex items-center justify-between">
                  <select
                    value={catFilter}
                    onChange={(e) => setCatFilter(e.target.value)}
                    className="rounded-[8px] border border-[#E1E6EE] bg-white px-3 py-2 text-sm"
                  >
                    <option value="">All Categories</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                {filteredDocs.length === 0 ? (
                  <EmptyState
                    title="No documents uploaded"
                    description="Upload identity, address proof, or agreement documents above."
                  />
                ) : (
                  <div className="overflow-x-auto rounded-[12px] border border-[#E1E6EE] bg-white">
                    <table className="min-w-full divide-y divide-[#E1E6EE] text-left text-sm">
                      <thead className="bg-[#F6F8FB] text-xs uppercase text-[#5E6B7A]">
                        <tr>
                          <th className="px-4 py-3">Document</th>
                          <th className="px-4 py-3">Category</th>
                          <th className="px-4 py-3">Size</th>
                          <th className="px-4 py-3">Uploaded</th>
                          <th className="px-4 py-3">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E1E6EE]">
                        {filteredDocs.map((d) => (
                          <tr key={d.id}>
                            <td className="px-4 py-3">
                              <div className="font-medium text-[#1B2430]">
                                {d.documentName}
                              </div>
                              <div className="text-xs text-[#5E6B7A]">
                                {d.originalFilename ?? d.mime}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <StatusChip label={d.category.replace(/_/g, ' ')} tone="purple" />
                            </td>
                            <td className="px-4 py-3 text-[#5E6B7A]">
                              {formatFileSize(d.size)}
                            </td>
                            <td className="px-4 py-3 text-[#5E6B7A]">
                              {formatIndianDate(d.createdAt)}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex gap-2 text-xs font-medium">
                                <button
                                  type="button"
                                  onClick={() => openDocument(d.id, 'inline')}
                                  className="text-[#1F4EA3] hover:underline"
                                >
                                  View
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openDocument(d.id, 'attachment')}
                                  className="text-[#1F4EA3] hover:underline"
                                >
                                  Download
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteDocId(d.id)}
                                  className="text-[#C62828] hover:underline"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <ErrorRetry message={error ?? 'Employee not found'} onRetry={loadEmployee} />
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteDocId)}
        title="Delete document?"
        description="The document will be soft-deleted and hidden from ordinary access."
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteDocId(null)}
        onConfirm={async () => {
          if (!deleteDocId) return;
          try {
            await apiFetch(`/users/${id}/documents/${deleteDocId}`, {
              method: 'DELETE',
            });
            setDeleteDocId(null);
            await loadDocs();
          } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Delete failed');
          }
        }}
      />

      <ConfirmDialog
        open={confirmDeactivate}
        title="Deactivate employee?"
        description="Active sessions will be revoked immediately and login will be blocked."
        confirmLabel="Deactivate"
        danger
        onCancel={() => setConfirmDeactivate(false)}
        onConfirm={async () => {
          try {
            const updated = await apiFetch<EmployeeDetail>(`/users/${id}/deactivate`, {
              method: 'POST',
              body: JSON.stringify({}),
            });
            setEmp(updated);
            setConfirmDeactivate(false);
            setMessage('Employee deactivated.');
          } catch (err) {
            setConfirmDeactivate(false);
            setError(err instanceof ApiError ? err.message : 'Deactivation failed');
          }
        }}
      />

      <ConfirmDialog
        open={confirmDeleteUser}
        title="Soft-delete employee?"
        description="This will deactivate and soft-delete the employee record."
        confirmLabel="Soft Delete"
        danger
        onCancel={() => setConfirmDeleteUser(false)}
        onConfirm={async () => {
          try {
            await apiFetch(`/users/${id}`, { method: 'DELETE' });
            router.replace('/employees');
          } catch (err) {
            setConfirmDeleteUser(false);
            setError(err instanceof ApiError ? err.message : 'Delete failed');
          }
        }}
      />

      {resetTempPass ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-[12px] bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-[#1B2430]">
              Temporary Password Generated
            </h3>
            <p className="mt-2 text-sm text-[#5E6B7A]">
              Share this password securely. It will not be shown again.
            </p>
            <div className="mt-4 rounded-[8px] border border-[#E1E6EE] bg-[#F6F8FB] p-3 font-mono text-sm">
              {resetTempPass}
            </div>
            <div className="mt-4 flex justify-end">
              <PrimaryButton onClick={() => setResetTempPass(null)}>
                Close
              </PrimaryButton>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
