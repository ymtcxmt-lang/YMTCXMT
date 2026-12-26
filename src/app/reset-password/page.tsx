'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Lock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.updateUser({ password });
      if (err) {
        setError(err.message);
        setLoading(false);
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Could not update password.');
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--surface)] px-4 py-14">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-white p-7 shadow-sm sm:p-9"
      >
        <h1 className="m-0 mb-1.5 text-2xl font-extrabold text-[var(--navy-950)]">Set New Password</h1>
        <p className="m-0 mb-6 text-sm text-[var(--muted)]">Choose a strong password (minimum 8 characters).</p>
        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <div className="mb-4 flex flex-col gap-1.5">
          <label htmlFor="rp-pass" className="text-sm font-semibold text-[var(--ink)]">New Password</label>
          <input
            id="rp-pass"
            type="password"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="min-h-[44px] rounded-lg border border-slate-300 px-3.5 text-sm outline-none focus:border-[var(--blue-600)]"
          />
        </div>
        <div className="mb-6 flex flex-col gap-1.5">
          <label htmlFor="rp-conf" className="text-sm font-semibold text-[var(--ink)]">Confirm Password</label>
          <input
            id="rp-conf"
            type="password"
            minLength={8}
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="min-h-[44px] rounded-lg border border-slate-300 px-3.5 text-sm outline-none focus:border-[var(--blue-600)]"
          />
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary w-full">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </main>
  );
}

