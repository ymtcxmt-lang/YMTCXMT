import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { AdminNav } from '@/components/ui/AdminNav';
import { requireAdmin } from '@/lib/supabase/auth-guard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Panel',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const { supabase, profile } = await requireAdmin();

  const [usersRes, paymentsRes, requestsRes, postsRes] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('payment_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('service_requests').select('id', { count: 'exact', head: true }).in('status', ['submitted', 'quoted', 'accepted', 'in_progress']),
    supabase.from('newsroom_posts').select('id', { count: 'exact', head: true }),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-10">
        <div className="site-container">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[var(--blue-600)] uppercase">
                <ShieldCheck size={14} />
                Server-Verified Admin
              </div>
              <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[var(--navy-950)]">
                Admin Control Panel
              </h1>
              <p className="m-0 mt-1 text-sm text-[var(--muted)]">Signed in as {profile.email}</p>
            </div>
            <Link href="/dashboard" className="btn btn-outline btn-sm">User Dashboard</Link>
          </div>

          <AdminNav />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/admin/users" className="rounded-xl border border-[var(--border)] bg-white p-6 shadow-xs transition hover:border-[var(--blue-400)] hover:shadow-sm">
              <div className="text-xs font-bold tracking-wider text-[var(--muted)] uppercase">Registered Users</div>
              <div className="mt-2 font-mono text-3xl font-extrabold text-[var(--navy-950)]">{usersRes.count ?? 0}</div>
            </Link>
            <Link href="/admin/payments" className="rounded-xl border border-[var(--border)] bg-white p-6 shadow-xs transition hover:border-[var(--blue-400)] hover:shadow-sm">
              <div className="text-xs font-bold tracking-wider text-[var(--muted)] uppercase">Pending Payments</div>
              <div className="mt-2 font-mono text-3xl font-extrabold text-[var(--blue-600)]">{paymentsRes.count ?? 0}</div>
            </Link>
            <Link href="/admin/requests" className="rounded-xl border border-[var(--border)] bg-white p-6 shadow-xs transition hover:border-[var(--blue-400)] hover:shadow-sm">
              <div className="text-xs font-bold tracking-wider text-[var(--muted)] uppercase">Active Requests</div>
              <div className="mt-2 font-mono text-3xl font-extrabold text-[var(--navy-950)]">{requestsRes.count ?? 0}</div>
            </Link>
            <Link href="/admin/blog" className="rounded-xl border border-[var(--border)] bg-white p-6 shadow-xs transition hover:border-[var(--blue-400)] hover:shadow-sm">
              <div className="text-xs font-bold tracking-wider text-[var(--muted)] uppercase">Blog Articles</div>
              <div className="mt-2 font-mono text-3xl font-extrabold text-emerald-700">{postsRes.count ?? 0}</div>
            </Link>
          </div>

          <div className="mt-8 rounded-2xl border border-[var(--border)] bg-white p-6 shadow-xs">
            <h2 className="m-0 mb-4 text-base font-extrabold text-[var(--navy-950)]">
              Quick Actions
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Link
                href="/admin/payments"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--navy-950)] transition hover:border-[var(--blue-500)] hover:bg-[var(--blue-50)] hover:text-[var(--blue-600)]"
              >
                Verify Payment Screenshots →
              </Link>
              <Link
                href="/admin/users"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--navy-950)] transition hover:border-[var(--blue-500)] hover:bg-[var(--blue-50)] hover:text-[var(--blue-600)]"
              >
                Manage Users &amp; Adjust Shares →
              </Link>
              <Link
                href="/admin/requests"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--navy-950)] transition hover:border-[var(--blue-500)] hover:bg-[var(--blue-50)] hover:text-[var(--blue-600)]"
              >
                Review Requests &amp; Reply →
              </Link>
              <Link
                href="/admin/repair-centers"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--navy-950)] transition hover:border-[var(--blue-500)] hover:bg-[var(--blue-50)] hover:text-[var(--blue-600)]"
              >
                Manage Repair Centers →
              </Link>
              <Link
                href="/admin/blog"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--navy-950)] transition hover:border-[var(--blue-500)] hover:bg-[var(--blue-50)] hover:text-[var(--blue-600)]"
              >
                Blog &amp; Newsroom Articles →
              </Link>
              <Link
                href="/admin/content"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--navy-950)] transition hover:border-[var(--blue-500)] hover:bg-[var(--blue-50)] hover:text-[var(--blue-600)]"
              >
                Share Packs &amp; Crypto Wallet →
              </Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
