'use client';

import { useState } from 'react';
import { AppShell } from '../../../components/layout/AppShell';
import { ErrorRetry, PrimaryButton, StatusChip } from '../../../components/ui';
import { API_BASE_URL, ApiError, useAuth } from '../../../lib/auth-client';

interface ImportError {
  row: number;
  column: string;
  code: string;
  message: string;
}

interface ImportResult {
  dryRun: boolean;
  totalRows: number;
  valid: boolean;
  errors: ImportError[];
  createdCount?: number;
  credentials?: { employeeCode: string; temporaryPassword: string }[];
}

export default function EmployeeImportPage() {
  const { apiFetch } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [sendCreds, setSendCreds] = useState(false);
  const [returnCreds, setReturnCreds] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function downloadTemplate() {
    try {
      const csv = await apiFetch<string>('/users/import/template');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'employee-import-template.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      window.open(`${API_BASE_URL}/users/import/template`, '_blank');
    }
  }

  async function runImport(dryRun: boolean) {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    const fd = new FormData();
    fd.append('file', file);
    const params = new URLSearchParams({
      dry_run: String(dryRun),
      send_credentials: String(sendCreds),
      return_credentials: String(returnCreds),
    });
    try {
      const data = await apiFetch<ImportResult>(
        `/users/import?${params.toString()}`,
        { method: 'POST', body: fd },
      );
      setResult(data);
    } catch (err) {
      if (err instanceof ApiError) {
        const errs = (err.details?.errors ?? []) as ImportError[];
        if (errs.length > 0) {
          setResult({
            dryRun,
            totalRows: Number(err.details?.totalRows ?? 0),
            valid: false,
            errors: errs,
          });
        }
        setError(err.message);
      } else {
        setError('Import failed');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell allowedRoles={['ADMIN']}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B2430]">
              Bulk Employee CSV Import
            </h1>
            <p className="text-sm text-[#5E6B7A]">
              All-or-nothing import (max 500 rows, 2 MB). Always run dry-run first.
            </p>
          </div>
          <PrimaryButton variant="secondary" onClick={downloadTemplate}>
            Download CSV Template
          </PrimaryButton>
        </div>

        <section className="space-y-4 rounded-[12px] border border-[#E1E6EE] bg-white p-6">
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block w-full rounded-[8px] border border-[#E1E6EE] p-2 text-sm"
          />
          <div className="flex flex-wrap gap-6 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={sendCreds}
                onChange={(e) => setSendCreds(e.target.checked)}
              />
              Send credentials via Email/SMS
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={returnCreds}
                onChange={(e) => setReturnCreds(e.target.checked)}
              />
              Show generated one-time passwords
            </label>
          </div>
          <div className="flex gap-3">
            <PrimaryButton
              variant="secondary"
              disabled={!file || busy}
              onClick={() => runImport(true)}
            >
              {busy ? 'Validating...' : 'Validate (Dry Run)'}
            </PrimaryButton>
            <PrimaryButton
              disabled={!file || busy}
              onClick={() => runImport(false)}
            >
              {busy ? 'Importing...' : 'Import Employees'}
            </PrimaryButton>
          </div>
        </section>

        {error ? <ErrorRetry message={error} /> : null}

        {result ? (
          <section className="space-y-4 rounded-[12px] border border-[#E1E6EE] bg-white p-6">
            <div className="flex items-center gap-3">
              <StatusChip
                label={result.valid ? 'VALID' : 'ERRORS FOUND'}
                tone={result.valid ? 'success' : 'danger'}
              />
              <span className="text-sm text-[#5E6B7A]">
                {result.totalRows} row(s) processed
                {result.createdCount !== undefined
                  ? ` · ${result.createdCount} created`
                  : ''}
              </span>
            </div>

            {result.errors.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-[#E1E6EE] text-left text-xs">
                  <thead className="bg-[#F6F8FB] uppercase text-[#5E6B7A]">
                    <tr>
                      <th className="px-3 py-2">Row</th>
                      <th className="px-3 py-2">Column</th>
                      <th className="px-3 py-2">Code</th>
                      <th className="px-3 py-2">Message</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E1E6EE]">
                    {result.errors.map((err, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2">{err.row}</td>
                        <td className="px-3 py-2 font-mono">{err.column}</td>
                        <td className="px-3 py-2">
                          <StatusChip label={err.code} tone="danger" />
                        </td>
                        <td className="px-3 py-2">{err.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            {result.credentials && result.credentials.length > 0 ? (
              <div className="rounded-[8px] border border-[#FFE0B2] bg-[#FFF3E0] p-4">
                <p className="text-sm font-semibold text-[#B26A00]">
                  One-time generated passwords (save now — never logged):
                </p>
                <div className="mt-2 max-h-60 overflow-y-auto font-mono text-xs">
                  {result.credentials.map((c) => (
                    <div key={c.employeeCode}>
                      {c.employeeCode}: {c.temporaryPassword}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}
