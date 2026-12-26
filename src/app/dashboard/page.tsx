import type { Metadata } from 'next';
import Link from 'next/link';
import { Coins, History, Shield, User } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { DashboardNav } from '@/components/ui/DashboardNav';
import { SignOutButton } from '@/components/auth/SignOutButton';
import { SignedPreviewButton } from '@/components/ui/SignedPreviewButton';
import { requireUser } from '@/lib/supabase/auth-guard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Dashboard',
  robots: { index: false, follow: false },
};

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-800 border border-amber-200',
  approved: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  rejected: 'bg-red-50 text-red-700 border border-red-200',
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { supabase, user, profile, profileError } = await requireUser();
  const params = await searchParams;

  const [{ data: payments }, { data: ledger }] = await Promise.all([
    supabase
      .from('payment_requests')
      .select('id, currency, amount_paid, tx_id_raw, screenshot_path, status, approved_tokens, reject_reason, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20),
    supabase
      .from('token_ledger')
      .select('id, amount, entry_type, reason, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-10">
        <div className="site-container">
          {profileError && (
            <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              Profile load error: {profileError}
            </div>
          )}
          {params.error === 'admin_required' && (
            <div role="alert" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
              Admin access is required to open <code>/admin</code>.
            </div>
          )}

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="section-kicker">User Area</div>
              <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[var(--navy-950)]">
                Welcome, {profile?.full_name || user.email}
              </h1>
              <p className="m-0 mt-1 text-sm text-[var(--muted)]">
                {user.email} · {profile?.country || 'Country not set'} {profile?.country_code} {profile?.mobile}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {profile?.role === 'admin' && (
                <Link href="/admin" className="btn btn-navy btn-sm">
                  <Shield size={15} />
                  Admin Panel
                </Link>
              )}
              <SignOutButton />
            </div>
          </div>

          <DashboardNav />

          {/* KPI Cards */}
          <div className="mb-8 grid gap-5 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--border)] bg-white p-6 shadow-xs">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--muted)] uppercase">
                <Coins size={15} className="text-[var(--blue-600)]" />
                Available Tokens
              </div>
              <div className="font-mono text-3xl font-extrabold text-[var(--navy-950)]">
                {profile?.token_balance ?? 0}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-white p-6 shadow-xs">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--muted)] uppercase">
                <Coins size={15} className="text-amber-600" />
                Held Tokens
              </div>
              <div className="font-mono text-3xl font-extrabold text-[var(--navy-950)]">
                {profile?.held_tokens ?? 0}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-white p-6 shadow-xs">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--muted)] uppercase">
                <User size={15} className="text-[var(--blue-600)]" />
                Account Role
              </div>
              <div className="font-mono text-xl font-bold uppercase text-[var(--blue-600)]">
                {profile?.role ?? 'user'}
              </div>
            </div>
          </div>

          {/* Payment Requests Status */}
          <section className="mb-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="m-0 text-xl font-extrabold text-[var(--navy-950)]">Payment Requests</h2>
              <Link href="/dashboard/buy-tokens" className="btn btn-primary btn-sm">
                <Coins size={15} />
                Buy Tokens
              </Link>
            </div>

            {!payments || payments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-[var(--muted)]">
                No payment proofs submitted yet. Click <strong>Buy Tokens</strong> to top up your wallet.
              </div>
            ) : (
              <>
                {/* Desktop table */}
                <div className="hidden overflow-hidden rounded-xl border border-[var(--border)] bg-white shadow-xs md:block">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-[var(--navy-950)] text-xs tracking-wider text-white uppercase">
                      <tr>
                        <th className="px-4 py-3.5">Date</th>
                        <th className="px-4 py-3.5">Amount</th>
                        <th className="px-4 py-3.5">TxID / UTR</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5">Tokens / Note</th>
                        <th className="px-4 py-3.5">Proof</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {payments.map((p) => (
                        <tr key={p.id}>
                          <td className="px-4 py-3.5 text-xs text-[var(--muted)]">
                            {new Date(p.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3.5 font-mono font-bold text-[var(--navy-950)]">
                            {p.amount_paid} {p.currency}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs">{p.tx_id_raw}</td>
                          <td className="px-4 py-3.5">
                            <span className={`badge uppercase ${STATUS_BADGE[p.status] || ''}`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-xs">
                            {p.status === 'approved' && (
                              <strong className="font-mono text-emerald-700">+{p.approved_tokens} tokens</strong>
                            )}
                            {p.status === 'rejected' && (
                              <span className="text-red-700">{p.reject_reason || 'Rejected'}</span>
                            )}
                            {p.status === 'pending' && (
                              <span className="text-[var(--muted)]">Awaiting admin review</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <SignedPreviewButton bucket="payment-proofs" path={p.screenshot_path} label="View" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <div className="flex flex-col gap-3 md:hidden">
                  {payments.map((p) => (
                    <div key={p.id} className="rounded-xl border border-[var(--border)] bg-white p-4 shadow-xs">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <strong className="font-mono text-base text-[var(--navy-950)]">
                          {p.amount_paid} {p.currency}
                        </strong>
                        <span className={`badge uppercase ${STATUS_BADGE[p.status] || ''}`}>{p.status}</span>
                      </div>
                      <div className="mb-1 font-mono text-xs text-[var(--muted)]">TX: {p.tx_id_raw}</div>
                      <div className="mb-3 text-xs text-[var(--body)]">
                        {p.status === 'approved' && `Credited: +${p.approved_tokens} tokens`}
                        {p.status === 'rejected' && `Reason: ${p.reject_reason}`}
                        {p.status === 'pending' && 'Awaiting admin review'}
                      </div>
                      <SignedPreviewButton bucket="payment-proofs" path={p.screenshot_path} label="View Proof" />
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          {/* Full Token Ledger */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <History size={18} className="text-[var(--blue-600)]" />
              <h2 className="m-0 text-xl font-extrabold text-[var(--navy-950)]">Token History (Ledger)</h2>
            </div>

            {!ledger || ledger.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-[var(--muted)]">
                No token transactions recorded yet.
              </div>
            ) : (
              <>
                <div className="hidden overflow-hidden rounded-xl border border-[var(--border)] bg-white shadow-xs md:block">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-[var(--navy-950)] text-xs tracking-wider text-white uppercase">
                      <tr>
                        <th className="px-4 py-3.5">Date</th>
                        <th className="px-4 py-3.5">Type</th>
                        <th className="px-4 py-3.5">Amount</th>
                        <th className="px-4 py-3.5">Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {ledger.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3.5 text-xs text-[var(--muted)]">
                            {new Date(item.created_at).toLocaleString()}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="badge badge-info uppercase">{item.entry_type}</span>
                          </td>
                          <td className={`px-4 py-3.5 font-mono font-bold ${item.amount >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                            {item.amount > 0 ? `+${item.amount}` : item.amount}
                          </td>
                          <td className="px-4 py-3.5 text-[var(--body)]">{item.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col gap-3 md:hidden">
                  {ledger.map((item) => (
                    <div key={item.id} className="rounded-xl border border-[var(--border)] bg-white p-4 shadow-xs">
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="badge badge-info uppercase">{item.entry_type}</span>
                        <span className={`font-mono text-base font-bold ${item.amount >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                          {item.amount > 0 ? `+${item.amount}` : item.amount}
                        </span>
                      </div>
                      <p className="m-0 mb-1 text-sm text-[var(--ink)]">{item.reason}</p>
                      <span className="text-xs text-[var(--muted)]">{new Date(item.created_at).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
