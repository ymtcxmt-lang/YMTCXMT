'use client';

import { useState } from 'react';
import { ExternalLink, Loader2, X } from 'lucide-react';

interface SignedPreviewButtonProps {
  bucket: 'payment-proofs' | 'request-attachments';
  path: string;
  label?: string;
}

export function SignedPreviewButton({
  bucket,
  path,
  label = 'View Screenshot',
}: SignedPreviewButtonProps) {
  const [loading, setLoading] = useState(false);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [error, setError] = useState('');

  const openPreview = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch(
        `/api/storage/signed-url?bucket=${encodeURIComponent(bucket)}&path=${encodeURIComponent(path)}`
      );
      const data = await res.json();
      if (!res.ok || !data.signedUrl) {
        setError(data.error || 'Could not load image.');
      } else {
        setSignedUrl(data.signedUrl);
      }
    } catch {
      setError('Failed to fetch preview link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openPreview}
        disabled={loading}
        className="btn btn-outline btn-sm"
      >
        {loading ? <Loader2 size={14} className="animate-spin" /> : null}
        {loading ? 'Loading...' : label}
      </button>

      {error && (
        <span className="block text-xs font-medium text-red-600 mt-1">{error}</span>
      )}

      {signedUrl && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0B1A47]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setSignedUrl(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <strong className="text-sm text-[var(--navy-950)]">Private Payment Proof</strong>
              <div className="flex items-center gap-2">
                <a
                  href={signedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  <ExternalLink size={14} />
                  Open Full
                </a>
                <button
                  type="button"
                  onClick={() => setSignedUrl(null)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
                  aria-label="Close preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={signedUrl}
              alt="Payment proof screenshot"
              className="mx-auto max-h-[70vh] w-auto rounded-lg border border-[var(--border)]"
            />
          </div>
        </div>
      )}
    </>
  );
}

