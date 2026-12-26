'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  ChevronRight,
  Loader2,
  MessageSquareText,
  X,
} from 'lucide-react';
import { SignedPreviewButton } from '@/components/ui/SignedPreviewButton';

export interface AdminRequestRow {
  id: string;
  title: string;
  product_topic: string;
  description: string;
  status: string;
  country: string;
  city: string;
  pin_code: string;
  quoted_tokens: number | null;
  held_tokens: number;
  resolution_note: string;
  attachment_path: string | null;
  created_at: string;
  profiles: { full_name: string; email: string; token_balance: number } | null;
}

const STATUS_STYLE: Record<string, string> = {
  submitted: 'border border-amber-200 bg-amber-50 text-amber-800',
  completed: 'border border-emerald-200 bg-emerald-50 text-emerald-800',
  cancelled: 'border border-slate-200 bg-slate-100 text-slate-600',
};

export function AdminRequestsClient({
  rows,
}: {
  rows: AdminRequestRow[];
  repairCenters?: { id: string; name: string; city: string; country: string }[];
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'submitted' | 'completed' | 'cancelled'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const visible = rows.filter((r) => filter === 'all' || r.status === filter);
  const selected = rows.find((r) => r.id === selectedId) || null;

  const runAction = async (row: AdminRequestRow) => {
    if (busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/requests/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel', requestId: row.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: data.error || 'Action failed.' });
      } else {
        setFeedback({
          type: 'ok',
          msg: 'Request closed without deducting coins.',
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error.' });
    } finally {
      setBusy(false);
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

      {/* Filter Pills */}
      <div className="mb-5 flex flex-wrap gap-2">
        {(['all', 'submitted', 'completed', 'cancelled'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`pill uppercase ${filter === s ? 'active' : ''}`}
          >
            {s === 'submitted' ? 'Pending' : s} (
            {s === 'all' ? rows.length : rows.filter((r) => r.status === s).length})
          </button>
        ))}
      </div>

      {/* Compact User Name List */}
      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-[var(--muted)]">
          No requests found.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-xs divide-y divide-[var(--border)]">
          {visible.map((r) => {
            const name = r.profiles?.full_name || r.profiles?.email || 'User';
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setSelectedId(r.id);
                  setFeedback(null);
                }}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-[var(--blue-50)]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-[15px] text-[var(--navy-950)]">{name}</strong>
                    <span className={`badge uppercase ${STATUS_STYLE[r.status] || 'badge-info'}`}>
                      {r.status === 'submitted' ? 'Pending' : r.status}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                    <span>{r.profiles?.email}</span>
                    <span>·</span>
                    <span className="font-mono font-semibold text-[var(--navy-900)]">
                      Wallet: {r.profiles?.token_balance ?? 0} coins
                    </span>
                    <span>·</span>
                    <span>{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <ChevronRight size={18} className="shrink-0 text-[var(--muted)]" />
              </button>
            );
          })}
        </div>
      )}

      {/* Detail Modal when Admin clicks a User Name */}
      {selected && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0B1A47]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
              <div>
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h2 className="m-0 text-xl font-extrabold text-[var(--navy-950)]">
                    {selected.profiles?.full_name || 'User'}
                  </h2>
                  <span className={`badge uppercase ${STATUS_STYLE[selected.status] || 'badge-info'}`}>
                    {selected.status === 'submitted' ? 'Pending' : selected.status}
                  </span>
                </div>
                <div className="text-xs text-[var(--muted)]">
                  {selected.profiles?.email} · Wallet Balance:{' '}
                  <strong className="font-mono text-[var(--navy-950)]">
                    {selected.profiles?.token_balance ?? 0} coins
                  </strong>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Problem Description */}
            <div className="mb-5">
              <div className="mb-1.5 text-xs font-bold tracking-wider text-[var(--muted)] uppercase">
                Problem Description
              </div>
              <div className="whitespace-pre-line rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm leading-relaxed text-[var(--ink)]">
                {selected.description}
              </div>
            </div>

            {/* Optional Attachment */}
            <div className="mb-6">
              <div className="mb-1.5 text-xs font-bold tracking-wider text-[var(--muted)] uppercase">
                Attachment
              </div>
              {selected.attachment_path ? (
                <SignedPreviewButton
                  bucket="request-attachments"
                  path={selected.attachment_path}
                  label="View Attachment"
                />
              ) : (
                <p className="m-0 text-xs text-[var(--muted)]">No file attached.</p>
              )}
            </div>

            {feedback && (
              <div
                role="alert"
                className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                  feedback.type === 'ok'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {feedback.msg}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--border)] pt-4">
              <Link
                href={`/dashboard/requests/${selected.id}`}
                className="btn btn-primary"
              >
                <MessageSquareText size={16} />
                Open Chat
              </Link>

              {selected.status === 'completed' ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
                  <CheckCircle2 size={15} /> Completed
                </span>
              ) : (
                selected.status !== 'cancelled' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => runAction(selected)}
                    className="btn btn-sm border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                  >
                    {busy && <Loader2 size={14} className="animate-spin" />}
                    Close (No Charge)
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
