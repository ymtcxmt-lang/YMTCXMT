import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Coins, Lock } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { DashboardNav } from '@/components/ui/DashboardNav';
import { NewRequestClient } from '@/components/dashboard/NewRequestClient';
import { requireUser } from '@/lib/supabase/auth-guard';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'My Service Requests', robots: { index: false, follow: false } };

export default async function DashboardRequestsPage() {
  const { supabase, user, profile } = await requireUser();
  const isAdmin = profile?.role === 'admin';
  const tokenBalance = profile?.token_balance ?? 0;
  const chatLocked = !isAdmin && tokenBalance <= 0;

  const { data: requests } = await supabase
    .from('service_requests')
    .select('id, title, description, status, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-10">
        <div className="site-container">
          <div className="mb-6">
            <div className="section-kicker">User Area</div>
            <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[var(--navy-950)]">
              My Requests
            </h1>
          </div>
          <DashboardNav />

          {chatLocked ? (
            <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-xs sm:p-10">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <Lock size={22} />
              </div>
              <h2 className="m-0 mb-2 text-xl font-extrabold text-[var(--navy-950)]">
                Buy Tokens to Unlock Support Chat
              </h2>
              <p className="mx-auto m-0 mb-6 max-w-md text-sm text-[var(--muted)]">
                Your wallet currently has <strong className="font-mono text-[var(--navy-950)]">0 tokens</strong>.
                Purchase tokens first to submit a problem and start live chat with our support team.
              </p>
              <Link href="/dashboard/buy-tokens" className="btn btn-primary">
                <Coins size={16} /> Buy Tokens
              </Link>
            </div>
          ) : (
            <NewRequestClient />
          )}

          <section className="mt-10">
            <h2 className="m-0 mb-4 text-xl font-extrabold text-[var(--navy-950)]">Your Submitted Problems</h2>
            {!requests || requests.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-[var(--muted)]">
                No requests submitted yet.
              </div>
            ) : (
              <div className="grid gap-3">
                {requests.map((r) => (
                  <Link
                    key={r.id}
                    href={chatLocked ? '/dashboard/buy-tokens' : `/dashboard/requests/${r.id}`}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-white p-5 shadow-xs transition hover:border-[var(--blue-400)] hover:shadow-sm"
                  >
                    <div className="min-w-0">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="badge badge-info uppercase">
                          {r.status === 'submitted' ? 'Pending' : r.status.replace('_', ' ')}
                        </span>
                      </div>
                      <strong className="block truncate text-base text-[var(--navy-950)]">{r.title}</strong>
                      <div className="mt-0.5 text-xs text-[var(--muted)]">{new Date(r.created_at).toLocaleString()}</div>
                    </div>
                    {chatLocked ? (
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-700">
                        <Lock size={14} /> Buy Tokens to Open
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-[var(--blue-600)]">
                        Open Chat <ArrowRight size={15} />
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

