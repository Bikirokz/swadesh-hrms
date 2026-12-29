'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useAuth, type UserRole } from '../../lib/auth-client';
import { LoadingSkeleton, StatusChip } from '../ui';

const NAV_ITEMS: { href: string; label: string; roles: UserRole[] }[] = [
  { href: '/dashboard', label: 'HR Dashboard', roles: ['HR', 'ADMIN'] },
  { href: '/attendance', label: 'Attendance', roles: ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN'] },
  { href: '/attendance/corrections', label: 'Corrections', roles: ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN'] },
  { href: '/attendance/team', label: 'Team Attendance', roles: ['MANAGER', 'HR', 'ADMIN'] },
  { href: '/leave', label: 'Leave', roles: ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN'] },
  { href: '/weekoff', label: 'Week-off', roles: ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN'] },
  { href: '/reimbursements', label: 'Reimbursements', roles: ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN'] },
  { href: '/reimbursements/payouts', label: 'Payouts', roles: ['HR', 'ADMIN'] },
  { href: '/salary-structures', label: 'Salary Structures', roles: ['HR'] },
  { href: '/payroll', label: 'Payroll', roles: ['HR'] },
  { href: '/payslips', label: 'My Payslips', roles: ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN'] },
  { href: '/approvals', label: 'Approvals', roles: ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN'] },
  { href: '/reports/attendance', label: 'Attendance Reports', roles: ['MANAGER', 'HR', 'ADMIN'] },
  { href: '/reports/leave', label: 'Leave Reports', roles: ['MANAGER', 'HR', 'ADMIN'] },
  { href: '/reports/reimbursements', label: 'Expense Reports', roles: ['HR', 'ADMIN'] },
  { href: '/reports/payroll', label: 'Payroll Summary', roles: ['HR', 'ADMIN'] },
  { href: '/reports/details', label: 'Detail Reports', roles: ['MANAGER', 'HR', 'ADMIN'] },
  { href: '/leave/manage', label: 'Leave Setup', roles: ['HR', 'ADMIN'] },
  { href: '/holidays', label: 'Holidays', roles: ['HR', 'ADMIN'] },
  { href: '/profile', label: 'My Profile', roles: ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN'] },
  { href: '/employees', label: 'Employees', roles: ['HR', 'ADMIN'] },
  { href: '/employees/import', label: 'Bulk Import', roles: ['ADMIN'] },
  { href: '/settings/locations', label: 'Locations', roles: ['ADMIN'] },
  { href: '/settings/departments', label: 'Departments', roles: ['ADMIN'] },
  { href: '/settings/system', label: 'System Settings', roles: ['ADMIN'] },
  { href: '/audit-logs', label: 'Audit Logs', roles: ['ADMIN'] },
];

export function AppShell({
  children,
  allowedRoles,
}: {
  children: ReactNode;
  allowedRoles?: UserRole[];
}) {
  const { user, loading, mustChangePassword, locationConsentRequired, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (mustChangePassword && pathname !== '/change-password') {
      router.replace('/change-password');
      return;
    }
    if (!mustChangePassword && locationConsentRequired && pathname !== '/consent') {
      router.replace('/consent');
    }
  }, [loading, user, mustChangePassword, locationConsentRequired, pathname, router]);

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <LoadingSkeleton rows={5} />
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-2xl p-8">
        <div className="rounded-[12px] border border-[#FFCDD2] bg-white p-6">
          <h1 className="text-lg font-semibold text-[#C62828]">Access Denied</h1>
          <p className="mt-2 text-sm text-[#5E6B7A]">
            Your role ({user.role}) does not have permission to view this page.
          </p>
          <Link
            href="/profile"
            className="mt-4 inline-flex rounded-[8px] bg-[#1F4EA3] px-4 py-2 text-sm font-medium text-white hover:bg-[#163A7A]"
          >
            Go to My Profile
          </Link>
        </div>
      </div>
    );
  }

  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  return (
    <div className="flex min-h-screen bg-[#F6F8FB]">
      <aside className="hidden w-64 flex-col border-r border-[#E1E6EE] bg-white md:flex">
        <div className="border-b border-[#E1E6EE] px-6 py-5">
          <p className="text-lg font-semibold text-[#1F4EA3]">Swadesh HRMS</p>
          <p className="text-xs text-[#5E6B7A]">Single-company workspace</p>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {visibleNav.map((item) => {
            const active =
              item.href === '/employees'
                ? pathname === '/employees' ||
                  (pathname.startsWith('/employees/') && pathname !== '/employees/import')
                : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-[8px] px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#E8EEF8] text-[#1F4EA3]'
                    : 'text-[#1B2430] hover:bg-[#F6F8FB]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[#E1E6EE] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-[#1F4EA3] md:hidden">
              Swadesh HRMS
            </span>
            <span className="hidden text-sm text-[#5E6B7A] sm:inline">
              {user.name} ({user.employeeCode})
            </span>
            <StatusChip label={user.role} tone="info" />
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/change-password"
              className="rounded-[8px] border border-[#E1E6EE] px-3 py-1.5 text-xs font-medium text-[#1B2430] hover:bg-[#F6F8FB]"
            >
              Change Password
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.replace('/login');
              }}
              className="rounded-[8px] border border-[#E1E6EE] px-3 py-1.5 text-xs font-medium text-[#C62828] hover:bg-[#FFEBEE]"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
