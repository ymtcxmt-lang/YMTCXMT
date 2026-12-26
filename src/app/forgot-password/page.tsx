'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Loader2, Mail } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (resetErr) {
        setError(resetErr.message);
      } else {
        setSent(true);
      }
    } catch {
      setError('Could not connect to authentication server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--surface)] px-4 py-14">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-white p-7 shadow-sm sm:p-9">
        {sent ? (
          <div className="text-center">
            <CheckCircle2 size={40} className="mx-auto mb-3 text-emerald-600" />
            <h1 className="m-0 mb-2 text-2xl font-extrabold text-[var(--navy-950)]">Reset Email Sent</h1>
            <p className="m-0 mb-6 text-sm text-[var(--muted)]">
              Check <strong>{email}</strong> for a link to set a new password.
            </p>
            <Link href="/login" className="btn btn-primary w-full">Back to Sign In</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <h1 className="m-0 mb-1.5 text-2xl font-extrabold text-[var(--navy-950)]">Forgot Password</h1>
            <p className="m-0 mb-6 text-sm text-[var(--muted)]">
              Enter your account email and we will send a password reset link.
            </p>
            {error && (
              <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
            <div className="mb-5 flex flex-col gap-1.5">
              <label htmlFor="fp-email" className="text-sm font-semibold text-[var(--ink)]">Email Address</label>
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[44px] rounded-lg border border-slate-300 px-3.5 text-sm outline-none focus:border-[var(--blue-600)]"
              />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary w-full">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
            <p className="m-0 mt-5 text-center text-sm text-[var(--muted)]">
              <Link href="/login" className="font-semibold text-[var(--blue-600)]">Back to Sign In</Link>
            </p>
          </form>
        )}
      </div>
    </main>
  );
}

