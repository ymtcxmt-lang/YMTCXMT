'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, PlusCircle, Search, MinusCircle } from 'lucide-react';

export interface AdminUserRow {
  id: string;
  full_name: string;
  email: string;
  country: string;
  country_code: string;
  mobile: string;
  role: 'user' | 'admin';
  token_balance: number;
  held_tokens: number;
  created_at: string;
}

export function AdminUsersClient({ users }: { users: AdminUserRow[] }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeUser, setActiveUser] = useState<AdminUserRow | null>(null);
  const [delta, setDelta] = useState('10');
  const [reason, setReason] = useState('');
  const [mode, setMode] = useState<'add' | 'deduct'>('add');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      `${u.full_name} ${u.email} ${u.country} ${u.mobile}`.toLowerCase().includes(q)
    );
  }, [users, query]);

  const submitAdjust = async () => {
    if (!activeUser) return;
    const raw = Number(delta);
    if (!Number.isInteger(raw) || raw <= 0) {
      setFeedback({ type: 'err', msg: 'Enter a positive whole number of tokens.' });
      return;
    }
    if (reason.trim().length < 3) {
      setFeedback({ type: 'err', msg: 'Please provide a clear reason (min 3 characters).' });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/tokens/adjust', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: activeUser.id,
          delta: mode === 'add' ? raw : -raw,
          reason: reason.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: data.error || 'Could not adjust tokens.' });
      } else {
        setFeedback({
          type: 'ok',
          msg: `Updated ${activeUser.email}: ${mode === 'add' ? '+' : '-'}${raw} tokens.`,
        });
        setActiveUser(null);
        setReason('');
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

      <div className="relative mb-5 max-w-md">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <label htmlFor="user-search" className="sr-only">Search users</label>
        <input
          id="user-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email, country, or mobile..."
          className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-[var(--blue-600)]"
        />
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-xl border border-[var(--border)] bg-white shadow-xs md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-[var(--navy-950)] text-xs tracking-wider text-white uppercase">
            <tr>
              <th className="px-4 py-3.5">User</th>
              <th className="px-4 py-3.5">Contact</th>
              <th className="px-4 py-3.5">Role</th>
              <th className="px-4 py-3.5">Available</th>
              <th className="px-4 py-3.5">Held</th>
              <th className="px-4 py-3.5">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {filtered.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3.5">
                  <strong className="text-[var(--navy-950)]">{u.full_name || '—'}</strong>
                  <div className="text-xs text-[var(--muted)]">{u.email}</div>
                </td>
                <td className="px-4 py-3.5 text-xs text-[var(--body)]">
                  {u.country || '—'}<br />
                  <span className="font-mono">{u.country_code} {u.mobile}</span>
                </td>
                <td className="px-4 py-3.5">
                  <span className="badge badge-info uppercase">{u.role}</span>
                </td>
                <td className="px-4 py-3.5 font-mono text-base font-extrabold text-[var(--navy-950)]">
                  {u.token_balance}
                </td>
                <td className="px-4 py-3.5 font-mono text-sm text-amber-700">{u.held_tokens}</td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveUser(u);
                      setMode('add');
                      setDelta('10');
                      setReason('');
                    }}
                    className="btn btn-outline btn-sm"
                  >
                    Adjust Tokens
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {filtered.map((u) => (
          <div key={u.id} className="rounded-xl border border-[var(--border)] bg-white p-4 shadow-xs">
            <div className="mb-1 flex items-center justify-between gap-2">
              <strong className="text-[var(--navy-950)]">{u.full_name || u.email}</strong>
              <span className="badge badge-info uppercase">{u.role}</span>
            </div>
            <div className="mb-2 text-xs text-[var(--muted)]">{u.email} · {u.country_code} {u.mobile}</div>
            <div className="mb-3 flex gap-4 font-mono text-sm">
              <span>Available: <strong>{u.token_balance}</strong></span>
              <span className="text-amber-700">Held: {u.held_tokens}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveUser(u);
                setMode('add');
                setDelta('10');
                setReason('');
              }}
              className="btn btn-outline btn-sm w-full"
            >
              Adjust Tokens
            </button>
          </div>
        ))}
      </div>

      {/* Adjust Tokens Modal */}
      {activeUser && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0B1A47]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveUser(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="m-0 mb-1 text-lg font-extrabold text-[var(--navy-950)]">
              Adjust Wallet Tokens
            </h2>
            <p className="m-0 mb-4 text-xs text-[var(--muted)]">
              {activeUser.full_name} ({activeUser.email}) · Current: <strong className="font-mono">{activeUser.token_balance}</strong> tokens
            </p>

            <div className="mb-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('add')}
                className={`btn btn-sm ${mode === 'add' ? 'btn-primary' : 'btn-outline'}`}
              >
                <PlusCircle size={15} /> Add (+)
              </button>
              <button
                type="button"
                onClick={() => setMode('deduct')}
                className={`btn btn-sm ${mode === 'deduct' ? 'bg-red-600 text-white' : 'btn-outline'}`}
              >
                <MinusCircle size={15} /> Deduct (-)
              </button>
            </div>

            <div className="mb-4 flex flex-col gap-1.5">
              <label htmlFor="adj-amt" className="text-sm font-semibold text-[var(--ink)]">Whole Tokens</label>
              <input
                id="adj-amt"
                type="number"
                min="1"
                step="1"
                value={delta}
                onChange={(e) => setDelta(e.target.value)}
                className="min-h-[44px] rounded-lg border border-slate-300 px-3 font-mono text-sm outline-none focus:border-[var(--blue-600)]"
              />
            </div>

            <div className="mb-5 flex flex-col gap-1.5">
              <label htmlFor="adj-reason" className="text-sm font-semibold text-[var(--ink)]">Reason (Required)</label>
              <input
                id="adj-reason"
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Solved NVMe driver issue"
                className="min-h-[44px] rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-[var(--blue-600)]"
              />
            </div>

            <div className="flex gap-2">
              <button type="button" disabled={busy} onClick={submitAdjust} className="btn btn-primary flex-1">
                {busy ? <Loader2 size={15} className="animate-spin" /> : null}
                {busy ? 'Saving...' : 'Apply Adjustment'}
              </button>
              <button type="button" onClick={() => setActiveUser(null)} className="btn btn-outline">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

