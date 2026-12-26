'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Send, Upload, X } from 'lucide-react';

export function NewRequestClient() {
  const router = useRouter();
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (description.trim().length < 5) {
      setError('Please describe your problem (at least 5 characters).');
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('description', description.trim());
      if (file) fd.append('attachment', file);

      const res = await fetch('/api/requests/submit', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit request.');
        setLoading(false);
        return;
      }

      setDescription('');
      setFile(null);
      router.push(`/dashboard/requests/${data.id}`);
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-xs sm:p-8"
    >
      <h2 className="m-0 mb-1 text-xl font-extrabold text-[var(--navy-950)]">
        Submit a Problem
      </h2>
      <p className="m-0 mb-6 text-sm text-[var(--muted)]">
        Describe your problem and attach a screenshot or file if needed. Standard charge: <strong>10 tokens per solved problem</strong>.
      </p>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="rq-desc" className="text-sm font-semibold text-[var(--ink)]">
          Problem Description *
        </label>
        <textarea
          id="rq-desc"
          rows={5}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe your problem here..."
          className="rounded-xl border border-slate-300 bg-white p-3.5 text-sm outline-none transition focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
        />
      </div>

      <div className="mt-5 flex flex-col gap-1.5">
        <label htmlFor="rq-file" className="text-sm font-semibold text-[var(--ink)]">
          Optional Attachment (JPG / PNG / WebP / PDF / TXT, max 5 MB)
        </label>
        <div className="relative">
          <label
            htmlFor="rq-file"
            className="flex min-h-[84px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-[var(--surface)] px-4 py-4 text-sm font-medium text-[var(--body)] transition hover:border-[var(--blue-500)] hover:bg-[var(--blue-50)]"
          >
            <Upload size={17} className="shrink-0 text-[var(--blue-600)]" />
            <span className="truncate">
              {file
                ? `${file.name} (${(file.size / 1024).toFixed(1)} KB)`
                : 'Choose optional screenshot or file'}
            </span>
            <input
              id="rq-file"
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf,text/plain"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="sr-only"
            />
          </label>
          {file && (
            <button
              type="button"
              onClick={() => setFile(null)}
              aria-label="Remove attachment"
              className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--muted)] hover:text-red-600"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      <button type="submit" disabled={loading} className="btn btn-primary mt-6 w-full sm:w-auto">
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        {loading ? 'Submitting...' : 'Submit Request'}
      </button>
    </form>
  );
}
