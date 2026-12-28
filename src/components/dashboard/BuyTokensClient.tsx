'use client';

import { DragEvent, FormEvent, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  CheckCircle2,
  CloudUpload,
  Coins,
  Copy,
  Info,
  Loader2,
  Minus,
  Package,
  Plus,
  Send,
  ShoppingCart,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { computeSharesPerDollar, formatUnitUsdRate } from '@/lib/share-rate';

interface Pack {
  id: string;
  name: string;
  tokens: number;
  price_usd: number;
  description: string;
}

/* Reuses existing payment_settings columns cleanly (no migration needed):
   bank_account_name   -> Coin name (e.g. USDT)
   bank_ifsc_swift     -> Network (e.g. BEP20 (BSC) / TRC20)
   bank_account_number -> Crypto wallet address
   paypal_email        -> Optional contract / memo / tag
*/
interface CryptoSettings {
  region: 'IN' | 'GLOBAL';
  bank_account_name: string;
  bank_account_number: string;
  bank_ifsc_swift: string;
  paypal_email: string;
  instructions: string;
}

interface BuyTokensClientProps {
  packs: Pack[];
  settings: CryptoSettings | null;
}

export function BuyTokensClient({ packs, settings }: BuyTokensClientProps) {
  const sharesPerDollar = useMemo(() => computeSharesPerDollar(packs), [packs]);
  const minCustomTokens = sharesPerDollar;
  const stepTokens = sharesPerDollar;

  const [mode, setMode] = useState<'packs' | 'custom'>('packs');
  const [selectedPackId, setSelectedPackId] = useState(packs[0]?.id || '');
  const [customTokens, setCustomTokens] = useState<number>(() => 10 * computeSharesPerDollar(packs));

  // Derive unit rate from smallest positive-price active pack (defaults to $0.10/share = $1 for 10)
  const usdRate = useMemo(() => {
    const candidates = packs
      .filter((p) => Number(p.tokens) > 0 && Number(p.price_usd) > 0)
      .sort((a, b) => Number(a.price_usd) - Number(b.price_usd));
    const basePack = candidates[0];
    return basePack ? Number(basePack.price_usd) / Number(basePack.tokens) : 0.1;
  }, [packs]);

  const formattedUnitRate = formatUnitUsdRate(usdRate);

  const selectedPack = packs.find((p) => p.id === selectedPackId) || packs[0] || null;
  const activeTokens =
    mode === 'packs' && selectedPack
      ? selectedPack.tokens
      : Math.max(minCustomTokens, customTokens);

  const totalUsd = useMemo(() => {
    if (mode === 'packs' && selectedPack) return Number(selectedPack.price_usd);
    return Number((activeTokens * usdRate).toFixed(2));
  }, [mode, selectedPack, activeTokens, usdRate]);

  const [txId, setTxId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const pickFile = (picked: File | null) => {
    if (!picked) {
      setFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(picked.type)) {
      setError('Only JPG, PNG, or WebP screenshots are allowed.');
      return;
    }
    if (picked.size > 5 * 1024 * 1024) {
      setError('Screenshot must be 5 MB or smaller.');
      return;
    }
    setError('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0] || null;
    if (dropped) pickFile(dropped);
  };

  const copyText = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const adjustTokens = (delta: number) => {
    setCustomTokens((prev) =>
      Math.max(minCustomTokens, (Number.isFinite(prev) ? prev : minCustomTokens) + delta)
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!txId.trim() || txId.trim().length < 4) {
      setError('Please enter your Transaction Hash / TxID (minimum 4 characters).');
      return;
    }
    if (!file) {
      setError('Please upload your payment screenshot (JPG, PNG, or WebP, max 5 MB).');
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('packId', mode === 'packs' && selectedPack ? selectedPack.id : '');
      fd.append('currency', 'USD');
      fd.append('amountPaid', totalUsd.toFixed(2));
      fd.append('txId', txId.trim());
      fd.append('screenshot', file);

      const res = await fetch('/api/payments/submit', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit payment proof.');
        setLoading(false);
        return;
      }

      setSuccess(true);
      setTxId('');
      pickFile(null);
    } catch {
      setError('Network error while uploading proof. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <CheckCircle2 size={46} className="mx-auto mb-3 text-emerald-600" />
        <h2 className="m-0 mb-2 text-2xl font-extrabold text-[var(--navy-950)]">
          Payment Submitted for Verification
        </h2>
        <p className="m-0 mx-auto mb-6 max-w-md text-sm leading-relaxed text-[var(--muted)]">
          Your crypto transfer screenshot and TxHash are now <strong>Pending</strong> admin review. Once verified, shares will appear in your wallet and ledger automatically.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/dashboard" className="btn btn-primary">
            View Status in Dashboard
          </Link>
          <button type="button" onClick={() => setSuccess(false)} className="btn btn-outline">
            Buy More Shares
          </button>
        </div>
      </div>
    );
  }

  const coinName = settings?.bank_account_name || '[COIN_NAME_e.g._USDT]';
  const networkName = settings?.bank_ifsc_swift || '[NETWORK_e.g._BEP20]';
  const walletAddress = settings?.bank_account_number || '[CRYPTO_WALLET_ADDRESS]';
  const contractNote = settings?.paypal_email || '';

  return (
    <div className="mx-auto max-w-xl">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-md sm:p-8"
      >
        {/* Card Header */}
        <div className="mb-6 flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#DCEBFA] bg-[var(--blue-50)] text-[var(--blue-600)]">
            <ShoppingCart size={22} />
          </div>
          <div>
            <h2 className="m-0 text-xl font-extrabold tracking-tight text-[var(--navy-950)]">
              Purchase
            </h2>
            <p className="m-0 mt-0.5 text-xs text-[var(--muted)] sm:text-sm">
              Buy Packs or Custom Shares ($1 = {sharesPerDollar.toLocaleString('en-US')} shares · ${formattedUnitRate}/share)
            </p>
          </div>
        </div>

        {/* Segmented Toggle: Buy by Packs | Custom Shares */}
        <div
          className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] p-1.5"
          role="tablist"
          aria-label="Purchase mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'packs'}
            onClick={() => setMode('packs')}
            className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg text-sm font-bold transition ${
              mode === 'packs'
                ? 'bg-[var(--blue-600)] text-white shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--navy-950)]'
            }`}
          >
            <Package size={16} />
            Buy by Packs
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'custom'}
            onClick={() => setMode('custom')}
            className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg text-sm font-bold transition ${
              mode === 'custom'
                ? 'bg-[var(--blue-600)] text-white shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--navy-950)]'
            }`}
          >
            <SlidersHorizontal size={16} />
            Custom Shares
          </button>
        </div>

        {/* Pack Selector OR Custom Stepper */}
        {mode === 'packs' ? (
          <div className="mb-5">
            <div className="mb-2.5 text-sm font-bold text-[var(--navy-950)]">
              Select Share Pack
            </div>
            {packs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-[var(--surface)] p-4 text-center text-xs text-[var(--muted)]">
                No active share packs yet. Run <code>supabase/seed.sql</code> in Supabase SQL Editor.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {packs.map((pack) => {
                  const active = pack.id === selectedPackId;
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => setSelectedPackId(pack.id)}
                      className={`flex flex-col items-start rounded-xl border p-4 text-left transition ${
                        active
                          ? 'border-[var(--blue-600)] bg-[var(--blue-50)] ring-2 ring-[#005CB9]/15'
                          : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--blue-400)] hover:bg-white'
                      }`}
                    >
                      <div className="mb-1.5 flex w-full items-center justify-between gap-2">
                        <strong className="text-sm text-[var(--navy-950)]">{pack.name}</strong>
                        <span className="badge badge-info font-mono">
                          {pack.tokens.toLocaleString('en-US')} shares
                        </span>
                      </div>
                      <div className="font-mono text-xl font-extrabold text-[var(--navy-950)]">
                        ${Number(pack.price_usd).toFixed(2)}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="mb-5">
            <label
              htmlFor="custom-tokens"
              className="mb-2.5 block text-sm font-bold text-[var(--navy-950)]"
            >
              Number of Shares (Min {minCustomTokens.toLocaleString('en-US')})
            </label>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => adjustTokens(-stepTokens)}
                aria-label="Decrease shares"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--navy-950)] transition hover:border-[var(--blue-600)] hover:bg-[var(--blue-50)] hover:text-[var(--blue-600)]"
              >
                <Minus size={18} />
              </button>
              <input
                id="custom-tokens"
                type="number"
                min={minCustomTokens}
                step={1}
                value={customTokens}
                onChange={(e) => {
                  const val = Math.floor(Number(e.target.value));
                  setCustomTokens(Number.isFinite(val) ? Math.max(1, val) : minCustomTokens);
                }}
                className="h-12 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-center font-mono text-xl font-extrabold text-[var(--navy-950)] outline-none transition focus:border-[var(--blue-600)] focus:bg-white focus:ring-2 focus:ring-[#005CB9]/15"
              />
              <button
                type="button"
                onClick={() => adjustTokens(stepTokens)}
                aria-label="Increase shares"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--navy-950)] transition hover:border-[var(--blue-600)] hover:bg-[var(--blue-50)] hover:text-[var(--blue-600)]"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Live Calculation Summary Box */}
        <div className="mb-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-[var(--muted)]">Price per Share</span>
            <span className="font-mono font-bold text-[var(--navy-950)]">
              ${formattedUnitRate} ($1 = {sharesPerDollar.toLocaleString('en-US')})
            </span>
          </div>
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-[var(--muted)]">Shares</span>
            <span className="font-mono font-bold text-[var(--navy-950)]">
              {activeTokens.toLocaleString('en-US')}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-[var(--border)] pt-3">
            <span className="text-sm font-bold text-[var(--navy-950)]">Total Amount</span>
            <span className="font-mono text-2xl font-extrabold text-[var(--blue-600)]">
              ${totalUsd.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Crypto Payment Instructions Box */}
        <div className="mb-5 rounded-xl border border-[#DCEBFA] bg-[var(--blue-50)] p-4 sm:p-5">
          <div className="mb-1.5 flex items-center gap-2 text-sm font-bold text-[var(--navy-900)]">
            <Info size={16} className="shrink-0 text-[var(--blue-600)]" />
            Payment Instructions
          </div>
          <p className="m-0 mb-3.5 text-xs leading-relaxed text-[var(--body)]">
            {settings?.instructions ||
              'Send the exact crypto amount to the wallet address below, then upload the payment screenshot.'}
          </p>

          <div className="space-y-2.5 rounded-xl border border-[#CBD5E1] bg-white p-3.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="font-medium text-[var(--muted)]">Coin: </span>
                <span className="font-mono font-bold text-[var(--navy-950)]">{coinName}</span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="font-medium text-[var(--muted)]">Network: </span>
                <span className="font-mono font-bold text-[var(--navy-950)]">{networkName}</span>
              </div>
            </div>
            {contractNote && (
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-medium text-[var(--muted)]">Contract: </span>
                  <span className="font-mono font-bold text-[var(--navy-950)]">{contractNote}</span>
                </div>
              </div>
            )}
            <div className="flex items-start justify-between gap-2 border-t border-[var(--border)] pt-2.5">
              <div className="min-w-0">
                <span className="block font-medium text-[var(--muted)]">Wallet Address:</span>
                <span className="mt-0.5 block break-all font-mono font-bold text-[var(--blue-600)]">
                  {walletAddress}
                </span>
              </div>
              <button
                type="button"
                onClick={() => copyText('address', walletAddress)}
                aria-label="Copy wallet address"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] transition hover:border-[var(--blue-500)] hover:text-[var(--blue-600)]"
              >
                {copiedKey === 'address' ? (
                  <Check size={15} className="text-emerald-600" />
                ) : (
                  <Copy size={15} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Transaction Hash / TxID */}
        <div className="mb-5 flex flex-col gap-1.5">
          <label htmlFor="bt-txid" className="text-sm font-bold text-[var(--navy-950)]">
            Transaction Hash / TxID *
          </label>
          <input
            id="bt-txid"
            type="text"
            required
            value={txId}
            onChange={(e) => setTxId(e.target.value)}
            placeholder="Paste transaction hash (TxID)"
            className="min-h-[44px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 font-mono text-sm text-[var(--navy-950)] outline-none transition focus:border-[var(--blue-600)] focus:bg-white focus:ring-2 focus:ring-[#005CB9]/15"
          />
        </div>

        {/* Upload Payment Screenshot */}
        <div className="mb-6 flex flex-col gap-1.5">
          <span className="text-sm font-bold text-[var(--navy-950)]">
            Upload Payment Screenshot *
          </span>

          {previewUrl && file ? (
            <div className="relative overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-3">
              <button
                type="button"
                onClick={() => pickFile(null)}
                aria-label="Remove screenshot"
                className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--ink)] shadow-sm hover:bg-red-50 hover:text-red-600"
              >
                <X size={16} />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Selected payment proof preview"
                className="mx-auto max-h-52 w-auto rounded-lg border border-[var(--border)] object-contain"
              />
              <div className="mt-2 truncate text-center text-xs font-medium text-[var(--muted)]">
                {file.name} · {(file.size / 1024).toFixed(1)} KB
              </div>
            </div>
          ) : (
            <label
              htmlFor="bt-file"
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={`flex min-h-[156px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
                dragActive
                  ? 'border-[var(--blue-600)] bg-[var(--blue-50)]'
                  : 'border-[var(--border-strong)] bg-[var(--surface)] hover:border-[var(--blue-500)] hover:bg-[var(--blue-50)]'
              }`}
            >
              <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--blue-600)] shadow-xs">
                <CloudUpload size={24} />
              </div>
              <span className="text-sm font-bold text-[var(--navy-950)]">
                Click or drag your screenshot here
              </span>
              <span className="mt-1 text-xs text-[var(--muted)]">
                PNG, JPG, WebP up to 5MB
              </span>
              <input
                id="bt-file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => pickFile(e.target.files?.[0] || null)}
                className="sr-only"
              />
            </label>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary min-h-[50px] w-full rounded-xl text-[15px] font-bold shadow-sm"
        >
          {loading ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              Submit for Verification
              <Send size={16} />
            </>
          )}
        </button>

        <div className="mt-3 flex items-center justify-center gap-1.5 text-[11.5px] text-[var(--muted)]">
          <Coins size={13} className="text-[var(--blue-600)]" />
          <span>Screenshots are stored privately and verified by admin before shares are credited.</span>
        </div>
      </form>
    </div>
  );
}
