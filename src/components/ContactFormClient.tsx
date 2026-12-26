'use client';

import { FormEvent, useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';

export function ContactFormClient() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, country, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not send message.');
        setLoading(false);
        return;
      }
      setSent(true);
      setName('');
      setEmail('');
      setCountry('');
      setMessage('');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <CheckCircle2 size={36} className="mx-auto mb-3 text-emerald-700" />
        <h2 className="m-0 mb-2 text-xl font-bold text-emerald-900">Message Sent</h2>
        <p className="m-0 mb-5 text-sm text-emerald-800">
          Thank you for reaching out. Our team has received your inquiry.
        </p>
        <button type="button" onClick={() => setSent(false)} className="btn btn-outline btn-sm">
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-xs sm:p-8"
    >
      <h2 className="m-0 mb-1 text-xl font-bold text-[var(--navy-950)]">Send a Message</h2>
      <p className="m-0 mb-6 text-sm text-[var(--muted)]">
        General inquiries, pre-sales questions, or technical support requests.
      </p>

      {error && (
        <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="c-name" className="text-sm font-semibold text-[var(--ink)]">Full Name *</label>
          <input
            id="c-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="c-email" className="text-sm font-semibold text-[var(--ink)]">Email *</label>
          <input
            id="c-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-1.5">
        <label htmlFor="c-country" className="text-sm font-semibold text-[var(--ink)]">Country</label>
        <input
          id="c-country"
          type="text"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          placeholder="e.g. India"
          className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
        />
      </div>

      <div className="mt-4 flex flex-col gap-1.5">
        <label htmlFor="c-msg" className="text-sm font-semibold text-[var(--ink)]">Message *</label>
        <textarea
          id="c-msg"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help?"
          className="rounded-lg border border-slate-300 bg-white p-3.5 text-sm outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
        />
      </div>

      <button type="submit" disabled={loading} className="btn btn-primary mt-6 w-full sm:w-auto">
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        {loading ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  );
}
