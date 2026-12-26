'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Loader2, X } from 'lucide-react';
import { SignedPreviewButton } from '@/components/ui/SignedPreviewButton';

export interface AdminPaymentRow {
  id: string;
  user_id: string;
  currency: string;
  amount_paid: number;
  tx_id_raw: string;
  screenshot_path: string;
  status: 'pending' | 'approved' | 'rejected';
  approved_tokens: number | null;
  reject_reason: string | null;
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
    country: string;
    country_code: string;
    mobile: string;
  } | null;
  token_packs: {
    name: string;
    tokens: number;
  } | null;
}

export function AdminPaymentsClient({ initialRows }: { initialRows: AdminPaymentRow[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [tokenInputs, setTokenInputs] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const row of initialRows) {
      init[row.id] = String(row.token_packs?.tokens ?? 10);
    }
    return init;
  });
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const visible = initialRows.filter((r) => filter === 'all' || r.status === filter);

  const handleAction = async (rowId: string, action: 'approve' | 'reject') => {
    if (busyId) return;
    setFeedback(null);
    setBusyId(rowId);

    try {
      const payload =
        action === 'approve'
          ? { action: 'approve', paymentId: rowId, tokens: Number(tokenInputs[rowId]) }
          : { action: 'reject', paymentId: rowId, reason: rejectReasons[rowId] || '' };

      const res = await fetch('/api/admin/payments/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: data.error || 'Action failed.' });
      } else {
        setFeedback({
          type: 'ok',
          msg: action === 'approve' ? 'Payment approved and tokens credited!' : 'Payment rejected with reason.',
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error.' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      {feedback && (
        <div
          role="alert"
          className={`mb-5 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {feedback.msg}
        </div>
      )}

      <div className="mb-5 flex flex-wrap gap-2">
        {(['pending', 'approved', 'rejected', 'all'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`pill uppercase ${filter === tab ? 'active' : ''}`}
          >
            {tab} ({tab === 'all' ? initialRows.length : initialRows.filter((r) => r.status === tab).length})
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-[var(--muted)]">
          No {filter} payment requests found.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {visible.map((row) => (
            <article key={row.id} className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xs sm:p-6">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <strong className="text-base text-[var(--navy-950)]">
                      {row.profiles?.full_name || 'User'}
                    </strong>
                    <span className={`badge uppercase ${
                      row.status === 'approved'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : row.status === 'rejected'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}>
                      {row.status}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {row.profiles?.email} · {row.profiles?.country} · {row.profiles?.country_code} {row.profiles?.mobile}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-sm">
                    <strong className="text-[var(--navy-950)]">{row.amount_paid} {row.currency}</strong>
                    <span className="text-xs text-[var(--muted)]">TX: {row.tx_id_raw}</span>
                    {row.token_packs && (
                      <span className="badge badge-info">{row.token_packs.name} ({row.token_packs.tokens})</span>
                    )}
                  </div>
                </div>
                <SignedPreviewButton bucket="payment-proofs" path={row.screenshot_path} label="View Screenshot" />
              </div>

              {row.status === 'pending' ? (
                <div className="grid gap-3 border-t border-[var(--border)] pt-4 md:grid-cols-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor={`tok-${row.id}`} className="text-xs font-bold text-[var(--ink)]">
                      Tokens to credit:
                    </label>
                    <input
                      id={`tok-${row.id}`}
                      type="number"
                      min="1"
                      step="1"
                      value={tokenInputs[row.id] ?? ''}
                      onChange={(e) => setTokenInputs({ ...tokenInputs, [row.id]: e.target.value })}
                      className="min-h-[40px] w-24 rounded-lg border border-slate-300 px-3 font-mono text-sm outline-none focus:border-[var(--blue-600)]"
                    />
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => handleAction(row.id, 'approve')}
                      className="btn btn-primary btn-sm"
                    >
                      {busyId === row.id ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                      Approve
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder="Rejection reason (required)"
                      value={rejectReasons[row.id] || ''}
                      onChange={(e) => setRejectReasons({ ...rejectReasons, [row.id]: e.target.value })}
                      className="min-h-[40px] flex-1 min-w-[180px] rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-red-500"
                    />
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => handleAction(row.id, 'reject')}
                      className="btn btn-sm border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                    >
                      <X size={14} />
                      Reject
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-t border-[var(--border)] pt-3 text-xs text-[var(--muted)]">
                  {row.status === 'approved' && `Approved & credited +${row.approved_tokens} tokens.`}
                  {row.status === 'rejected' && `Rejected reason: ${row.reject_reason}`}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

