import Link from 'next/link';
import { getServerApiBaseUrl } from '../lib/api-client';

export const dynamic = 'force-dynamic';

async function checkApiHealth(): Promise<{ status: string }> {
  const baseUrl = getServerApiBaseUrl();
  try {
    const res = await fetch(`${baseUrl}/health`, { cache: 'no-store' });
    if (!res.ok) {
      return { status: `degraded (${res.status})` };
    }
    const body = (await res.json()) as { status?: string };
    return { status: body.status ?? 'ok' };
  } catch {
    return { status: 'unreachable' };
  }
}

export default async function HomePage() {
  const health = await checkApiHealth();

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center p-6">
      <section className="rounded-xl border border-[#E1E6EE] bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-[#1B2430]">Swadesh HRMS</h1>
        <p className="mt-2 text-sm text-[#5E6B7A]">
          HRMS MVP Portal &middot; Backend API status:{' '}
          <span className="font-medium text-[#1F4EA3]">{health.status}</span>
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#1F4EA3] px-5 text-sm font-medium text-white hover:bg-[#163A7A]"
          >
            Go to Sign In
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#E1E6EE] bg-white px-5 text-sm font-medium text-[#1B2430] hover:bg-[#F6F8FB]"
          >
            HR Dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}
