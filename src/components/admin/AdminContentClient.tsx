'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Newspaper, Save, SlidersHorizontal } from 'lucide-react';
import { computeSharesPerDollar, formatUnitUsdRate, formatUsdPrice } from '@/lib/share-rate';

export interface CmsPack {
  id: string;
  name: string;
  tokens: number;
  price_usd: number;
  price_inr: number | null;
  price_inr_label: string;
  description: string;
  is_active: boolean;
}

export interface CmsPaymentSetting {
  region: 'IN' | 'GLOBAL';
  upi_id: string;
  bank_account_name: string;
  bank_account_number: string;
  bank_ifsc_swift: string;
  paypal_email: string;
  instructions: string;
}

export function AdminContentClient({
  packs,
  settings,
  postCount = 0,
}: {
  packs: CmsPack[];
  settings: CmsPaymentSetting[];
  postCount?: number;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<'packs' | 'payments'>('packs');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [packEdits, setPackEdits] = useState<CmsPack[]>(packs);
  const [settingEdits, setSettingEdits] = useState<CmsPaymentSetting[]>(settings);
  const [rateInput, setRateInput] = useState<string>(() =>
    String(computeSharesPerDollar(packs))
  );

  const parsedRate = Number(rateInput);
  const isValidRate = Number.isInteger(parsedRate) && parsedRate >= 1 && parsedRate <= 10_000;

  const updateGlobalRate = async () => {
    if (!isValidRate) {
      setFeedback({ type: 'err', msg: 'Enter a whole number between 1 and 10,000 shares per $1.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/content/rate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sharesPerDollar: parsedRate }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: data.error || 'Failed to update share rate.' });
      } else {
        if (Array.isArray(data.packs) && data.packs.length > 0) {
          setPackEdits(data.packs);
        }
        setRateInput(String(data.sharesPerDollar));
        setFeedback({
          type: 'ok',
          msg: `Updated rate everywhere: $1 = ${data.sharesPerDollar.toLocaleString('en-US')} Shares.`,
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error while updating rate.' });
    } finally {
      setBusy(false);
    }
  };

  const savePack = async (pack: CmsPack) => {
    setBusy(true);
    setFeedback(null);
    const res = await fetch('/api/admin/content/packs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: pack.id,
        name: pack.name,
        tokens: Number(pack.tokens),
        price_usd: Number(pack.price_usd),
        price_inr: pack.price_inr ? Number(pack.price_inr) : null,
        price_inr_label: pack.price_inr_label,
        description: pack.description,
        is_active: pack.is_active,
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) setFeedback({ type: 'err', msg: data.error || 'Failed to update pack.' });
    else {
      setFeedback({ type: 'ok', msg: `Saved pack: ${pack.name}` });
      router.refresh();
    }
  };

  const saveSetting = async (setting: CmsPaymentSetting) => {
    setBusy(true);
    setFeedback(null);
    const res = await fetch('/api/admin/content/payment-settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(setting),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) setFeedback({ type: 'err', msg: data.error || 'Failed to save settings.' });
    else {
      setFeedback({ type: 'ok', msg: `Saved ${setting.region} payment details.` });
      router.refresh();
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

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setTab('packs')}
          className={`pill ${tab === 'packs' ? 'active' : ''}`}
        >
          Share Packs ({packEdits.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('payments')}
          className={`pill ${tab === 'payments' ? 'active' : ''}`}
        >
          Crypto Wallet Details
        </button>
        <Link href="/admin/blog" className="btn btn-outline btn-sm ml-auto">
          <Newspaper size={15} />
          Manage Blog &amp; Articles ({postCount}) →
        </Link>
      </div>

      {/* Share Packs */}
      {tab === 'packs' && (
        <div className="space-y-6">
          {/* Global Share Exchange Rate Control */}
          <div className="rounded-2xl border border-[#DCEBFA] bg-[var(--blue-50)] p-6 shadow-xs">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[var(--blue-600)] uppercase">
                  <SlidersHorizontal size={14} />
                  Global Exchange Rate
                </div>
                <h2 className="m-0 text-lg font-extrabold text-[var(--navy-950)]">
                  Shares per $1 USD
                </h2>
                <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--body)]">
                  Changing this automatically updates all share packs, the Services page, and Buy Shares across the entire site.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
                <span className="font-mono text-sm font-bold text-[var(--navy-950)]">$1 =</span>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  step={1}
                  aria-label="Shares per 1 USD"
                  value={rateInput}
                  onChange={(e) => setRateInput(e.target.value)}
                  className="min-h-[42px] w-28 rounded-lg border border-[var(--border-strong)] bg-white px-3 text-center font-mono text-base font-extrabold text-[var(--navy-950)] outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
                />
                <span className="text-sm font-semibold text-[var(--body)]">Shares</span>
                <button
                  type="button"
                  disabled={busy || !isValidRate}
                  onClick={updateGlobalRate}
                  className="btn btn-primary btn-sm min-h-[42px]"
                >
                  <Save size={14} />
                  Update Rate Everywhere
                </button>
              </div>
            </div>

            {isValidRate && packEdits.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#DCEBFA] pt-3 text-xs text-[var(--navy-900)]">
                <span className="font-bold">Preview:</span>
                <span className="font-mono">
                  ${formatUnitUsdRate(1 / parsedRate)}/share
                </span>
                {packEdits.map((p) => (
                  <span key={p.id} className="rounded-md bg-white px-2 py-0.5 font-mono font-semibold text-[var(--navy-950)]">
                    {p.name} ({formatUsdPrice(p.price_usd)}) →{' '}
                    {Math.max(1, Math.round(Number(p.price_usd) * parsedRate)).toLocaleString('en-US')} Shares
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
          {packEdits.map((pack, idx) => (
            <div key={pack.id} className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-xs">
              <h3 className="m-0 mb-3 text-base font-extrabold text-[var(--navy-950)]">{pack.name}</h3>
              <div className="space-y-3">
                <input
                  value={pack.name}
                  onChange={(e) => {
                    const next = [...packEdits];
                    next[idx] = { ...pack, name: e.target.value };
                    setPackEdits(next);
                  }}
                  placeholder="Pack Name"
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={pack.tokens}
                    onChange={(e) => {
                      const next = [...packEdits];
                      next[idx] = { ...pack, tokens: Number(e.target.value) };
                      setPackEdits(next);
                    }}
                    placeholder="Shares"
                    className="min-h-[40px] rounded-lg border border-slate-300 px-2.5 font-mono text-sm"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={pack.price_usd}
                    onChange={(e) => {
                      const next = [...packEdits];
                      next[idx] = { ...pack, price_usd: Number(e.target.value) };
                      setPackEdits(next);
                    }}
                    placeholder="USD"
                    className="min-h-[40px] rounded-lg border border-slate-300 px-2.5 font-mono text-sm"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={pack.price_inr ?? ''}
                    onChange={(e) => {
                      const next = [...packEdits];
                      next[idx] = { ...pack, price_inr: e.target.value ? Number(e.target.value) : null };
                      setPackEdits(next);
                    }}
                    placeholder="INR"
                    className="min-h-[40px] rounded-lg border border-slate-300 px-2.5 font-mono text-sm"
                  />
                </div>
                <input
                  value={pack.price_inr_label}
                  onChange={(e) => {
                    const next = [...packEdits];
                    next[idx] = { ...pack, price_inr_label: e.target.value };
                    setPackEdits(next);
                  }}
                  placeholder="INR label"
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 font-mono text-xs"
                />
                <input
                  value={pack.description}
                  onChange={(e) => {
                    const next = [...packEdits];
                    next[idx] = { ...pack, description: e.target.value };
                    setPackEdits(next);
                  }}
                  placeholder="Description"
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={pack.is_active}
                    onChange={(e) => {
                      const next = [...packEdits];
                      next[idx] = { ...pack, is_active: e.target.checked };
                      setPackEdits(next);
                    }}
                  />
                  Active (visible in Buy Shares)
                </label>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => savePack(pack)}
                className="btn btn-primary btn-sm mt-4"
              >
                <Save size={14} /> Save Pack
              </button>
            </div>
          ))}
          </div>
        </div>
      )}

      {/* Crypto Wallet Settings */}
      {tab === 'payments' && (
        <div className="max-w-xl">
          {settingEdits
            .filter((s) => s.region === 'GLOBAL')
            .map((s) => {
              const idx = settingEdits.findIndex((x) => x.region === 'GLOBAL');
              return (
                <div key={s.region} className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-xs">
                  <h3 className="m-0 mb-1 text-base font-extrabold text-[var(--navy-950)]">
                    Crypto Wallet Address (Global)
                  </h3>
                  <p className="m-0 mb-4 text-xs text-[var(--muted)]">
                    Users send coins to this address and upload their payment screenshot + TxHash.
                  </p>
                  <div className="space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[var(--ink)]">Crypto Coin</label>
                      <input
                        value={s.bank_account_name}
                        onChange={(e) => {
                          const next = [...settingEdits];
                          next[idx] = { ...s, bank_account_name: e.target.value };
                          setSettingEdits(next);
                        }}
                        placeholder="e.g. USDT"
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[var(--ink)]">Network</label>
                      <input
                        value={s.bank_ifsc_swift}
                        onChange={(e) => {
                          const next = [...settingEdits];
                          next[idx] = { ...s, bank_ifsc_swift: e.target.value };
                          setSettingEdits(next);
                        }}
                        placeholder="e.g. BEP20 (Binance Smart Chain)"
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[var(--ink)]">Wallet Address</label>
                      <input
                        value={s.bank_account_number}
                        onChange={(e) => {
                          const next = [...settingEdits];
                          next[idx] = { ...s, bank_account_number: e.target.value };
                          setSettingEdits(next);
                        }}
                        placeholder="Paste your crypto wallet address"
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[var(--ink)]">Contract / Memo (Optional)</label>
                      <input
                        value={s.paypal_email}
                        onChange={(e) => {
                          const next = [...settingEdits];
                          next[idx] = { ...s, paypal_email: e.target.value };
                          setSettingEdits(next);
                        }}
                        placeholder="e.g. ****97955 (leave blank to hide)"
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[var(--ink)]">Payment Instructions</label>
                      <textarea
                        rows={3}
                        value={s.instructions}
                        onChange={(e) => {
                          const next = [...settingEdits];
                          next[idx] = { ...s, instructions: e.target.value };
                          setSettingEdits(next);
                        }}
                        placeholder="Send the exact amount to the wallet address below, then upload the payment screenshot."
                        className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => saveSetting(s)}
                    className="btn btn-primary btn-sm mt-5"
                  >
                    <Save size={14} /> Save Crypto Wallet Details
                  </button>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
