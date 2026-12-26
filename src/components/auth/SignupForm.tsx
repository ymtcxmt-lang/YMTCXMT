'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Loader2, UserPlus } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { signupSchema } from '@/lib/validation';

const COUNTRIES = [
  { name: 'India', code: '+91' },
  { name: 'United States', code: '+1' },
  { name: 'United Kingdom', code: '+44' },
  { name: 'Canada', code: '+1' },
  { name: 'Australia', code: '+61' },
  { name: 'United Arab Emirates', code: '+971' },
  { name: 'Singapore', code: '+65' },
  { name: 'Germany', code: '+49' },
  { name: 'Other', code: '+' },
];

export function SignupForm() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('India');
  const [countryCode, setCountryCode] = useState('+91');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const onCountryChange = (val: string) => {
    setCountry(val);
    const match = COUNTRIES.find((c) => c.name === val);
    if (match && match.code !== '+') {
      setCountryCode(match.code);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const parsed = signupSchema.safeParse({
      fullName,
      email,
      country,
      countryCode,
      mobile,
      password,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your input.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const emailRedirectTo = `${window.location.origin}/auth/callback?next=/dashboard`;

      const { error: authError } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo,
          data: {
            full_name: parsed.data.fullName,
            country: parsed.data.country,
            country_code: parsed.data.countryCode,
            mobile: parsed.data.mobile,
          },
        },
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      setSuccess(true);
    } catch {
      setError('Could not connect to authentication server.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <CheckCircle2 size={42} className="mx-auto mb-3 text-emerald-600" />
        <h1 className="m-0 mb-2 text-2xl font-extrabold text-[var(--navy-950)]">
          Check Your Email
        </h1>
        <p className="m-0 mb-6 text-sm leading-relaxed text-[var(--muted)]">
          We sent a verification link to <strong>{email}</strong>. Verify your email, then sign in to view your dashboard and share wallet.
        </p>
        <Link href="/login" className="btn btn-primary">
          Go to Sign In
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[var(--border)] bg-white p-7 shadow-sm sm:p-9"
    >
      <h1 className="m-0 mb-1.5 text-2xl font-extrabold tracking-tight text-[var(--navy-950)]">
        Create Account
      </h1>
      <p className="m-0 mb-6 text-sm text-[var(--muted)]">
        Required only when buying share packs or submitting online service requests.
      </p>

      {error && (
        <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="mb-4 flex flex-col gap-1.5">
        <label htmlFor="su-name" className="text-sm font-semibold text-[var(--ink)]">Full Name *</label>
        <input
          id="su-name"
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Your full name"
          className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
        />
      </div>

      <div className="mb-4 flex flex-col gap-1.5">
        <label htmlFor="su-email" className="text-sm font-semibold text-[var(--ink)]">Email Address *</label>
        <input
          id="su-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
        />
      </div>

      <div className="mb-4 flex flex-col gap-1.5">
        <label htmlFor="su-country" className="text-sm font-semibold text-[var(--ink)]">Country *</label>
        <select
          id="su-country"
          value={country}
          onChange={(e) => onCountryChange(e.target.value)}
          className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
        >
          {COUNTRIES.map((c) => (
            <option key={c.name} value={c.name}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="mb-4 grid grid-cols-[100px_1fr] gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="su-code" className="text-sm font-semibold text-[var(--ink)]">Code *</label>
          <input
            id="su-code"
            type="text"
            required
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            placeholder="+91"
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="su-mobile" className="text-sm font-semibold text-[var(--ink)]">Mobile Number *</label>
          <input
            id="su-mobile"
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="9876543210"
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
          />
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-1.5">
        <label htmlFor="su-pass" className="text-sm font-semibold text-[var(--ink)]">Password *</label>
        <input
          id="su-pass"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Minimum 8 characters"
          className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
        />
      </div>

      <button type="submit" disabled={loading} className="btn btn-primary w-full">
        {loading ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
        {loading ? 'Creating account...' : 'Create Account'}
      </button>

      <p className="m-0 mt-6 text-center text-sm text-[var(--muted)]">
        Already have an account?{' '}
        <Link href="/login" className="font-bold text-[var(--blue-600)] hover:text-[var(--navy-900)]">
          Sign In
        </Link>
      </p>
    </form>
  );
}

