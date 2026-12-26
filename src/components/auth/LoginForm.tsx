'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, LogIn } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { loginSchema } from '@/lib/validation';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/dashboard';
  const urlError = searchParams.get('error');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    urlError === 'auth_callback_failed'
      ? 'Verification link expired or invalid. Please sign in or request a new link.'
      : ''
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Invalid credentials.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      const safeNext = nextPath.startsWith('/') ? nextPath : '/dashboard';
      router.push(safeNext);
      router.refresh();
    } catch {
      setError('Could not connect to authentication server.');
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[var(--border)] bg-white p-7 shadow-sm sm:p-9"
    >
      <h1 className="m-0 mb-1.5 text-2xl font-extrabold tracking-tight text-[var(--navy-950)]">
        Sign In
      </h1>
      <p className="m-0 mb-6 text-sm text-[var(--muted)]">
        Access your wallet balance, share history, and service requests.
      </p>

      {error && (
        <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="mb-4 flex flex-col gap-1.5">
        <label htmlFor="login-email" className="text-sm font-semibold text-[var(--ink)]">
          Email Address
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
        />
      </div>

      <div className="mb-2 flex flex-col gap-1.5">
        <label htmlFor="login-password" className="text-sm font-semibold text-[var(--ink)]">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
        />
      </div>

      <div className="mb-6 flex justify-end">
        <Link href="/forgot-password" className="text-xs font-semibold text-[var(--blue-600)] hover:text-[var(--navy-900)]">
          Forgot password?
        </Link>
      </div>

      <button type="submit" disabled={loading} className="btn btn-primary w-full">
        {loading ? <Loader2 size={16} className="animate-spin" /> : <LogIn size={16} />}
        {loading ? 'Signing in...' : 'Sign In'}
      </button>

      <p className="m-0 mt-6 text-center text-sm text-[var(--muted)]">
        New here?{' '}
        <Link href="/signup" className="font-bold text-[var(--blue-600)] hover:text-[var(--navy-900)]">
          Create an account
        </Link>
      </p>
    </form>
  );
}

