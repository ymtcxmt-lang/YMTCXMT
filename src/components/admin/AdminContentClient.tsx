'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, Save, Trash2, Upload } from 'lucide-react';

export interface CmsPost {
  id: string;
  slug: string;
  title: string;
  category: 'Press Release' | 'Product Milestone' | 'Events' | 'Corporate';
  excerpt: string;
  content_html: string;
  cover_url: string;
  read_time: string;
  featured: boolean;
  status: 'draft' | 'published';
  seo_title: string;
  seo_description: string;
  published_at: string | null;
}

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
  posts,
  packs,
  settings,
}: {
  posts: CmsPost[];
  packs: CmsPack[];
  settings: CmsPaymentSetting[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<'newsroom' | 'packs' | 'payments'>('newsroom');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  // Newsroom post editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState<CmsPost['category']>('Press Release');
  const [excerpt, setExcerpt] = useState('');
  const [contentHtml, setContentHtml] = useState('');
  const [coverUrl, setCoverUrl] = useState('/assets/news-hero.jpg');
  const [readTime, setReadTime] = useState('3 min read');
  const [status, setStatus] = useState<'draft' | 'published'>('published');
  const [featured, setFeatured] = useState(false);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDesc, setSeoDesc] = useState('');

  // Editable packs / payment state
  const [packEdits, setPackEdits] = useState<CmsPack[]>(packs);
  const [settingEdits, setSettingEdits] = useState<CmsPaymentSetting[]>(settings);

  const resetPostForm = () => {
    setEditingId(null);
    setTitle(''); setSlug(''); setExcerpt(''); setContentHtml('');
    setCoverUrl('/assets/news-hero.jpg'); setReadTime('3 min read');
    setStatus('published'); setFeatured(false); setSeoTitle(''); setSeoDesc('');
  };

  const loadPost = (p: CmsPost) => {
    setEditingId(p.id);
    setTitle(p.title); setSlug(p.slug); setCategory(p.category);
    setExcerpt(p.excerpt); setContentHtml(p.content_html);
    setCoverUrl(p.cover_url); setReadTime(p.read_time);
    setStatus(p.status); setFeatured(p.featured);
    setSeoTitle(p.seo_title); setSeoDesc(p.seo_description);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const uploadCover = async (file: File) => {
    setUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/content/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: data.error || 'Cover upload failed.' });
      } else {
        setCoverUrl(data.url);
        setFeedback({ type: 'ok', msg: 'Cover image uploaded!' });
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Upload error.' });
    } finally {
      setUploading(false);
    }
  };

  const savePost = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/content/newsroom', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingId || undefined,
          title,
          slug,
          category,
          excerpt,
          content_html: contentHtml,
          cover_url: coverUrl,
          read_time: readTime,
          featured,
          status,
          seo_title: seoTitle,
          seo_description: seoDesc,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: data.error || 'Could not save post.' });
      } else {
        setFeedback({ type: 'ok', msg: editingId ? 'Post updated!' : 'Post created!' });
        resetPostForm();
        router.refresh();
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error.' });
    } finally {
      setBusy(false);
    }
  };

  const deletePost = async (id: string) => {
    if (!confirm('Delete this newsroom post?')) return;
    const res = await fetch(`/api/admin/content/newsroom?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      setFeedback({ type: 'ok', msg: 'Post deleted.' });
      router.refresh();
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
    else { setFeedback({ type: 'ok', msg: `Saved pack: ${pack.name}` }); router.refresh(); }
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
    else { setFeedback({ type: 'ok', msg: `Saved ${setting.region} payment details.` }); router.refresh(); }
  };

  return (
    <div>
      {feedback && (
        <div role="alert" className={`mb-5 rounded-xl border px-4 py-3 text-sm font-medium ${feedback.type === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-700'}`}>
          {feedback.msg}
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        <button type="button" onClick={() => setTab('newsroom')} className={`pill ${tab === 'newsroom' ? 'active' : ''}`}>
          Newsroom CMS ({posts.length})
        </button>
        <button type="button" onClick={() => setTab('packs')} className={`pill ${tab === 'packs' ? 'active' : ''}`}>
          Token Packs ({packEdits.length})
        </button>
        <button type="button" onClick={() => setTab('payments')} className={`pill ${tab === 'payments' ? 'active' : ''}`}>
          Payment Details
        </button>
      </div>

      {/* Newsroom CMS */}
      {tab === 'newsroom' && (
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <form onSubmit={savePost} className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="m-0 text-lg font-extrabold text-[var(--navy-950)]">
                {editingId ? 'Edit Newsroom Post' : 'Create Short Blog / Update'}
              </h2>
              {editingId && (
                <button type="button" onClick={resetPostForm} className="btn btn-outline btn-sm">New Post</button>
              )}
            </div>

            <div className="space-y-3">
              <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Post Title *" className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm" />
              <div className="grid gap-3 sm:grid-cols-2">
                <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="URL slug (auto if blank)" className="min-h-[42px] rounded-lg border border-slate-300 px-3 font-mono text-xs" />
                <select value={category} onChange={(e) => setCategory(e.target.value as CmsPost['category'])} className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 text-sm">
                  <option value="Press Release">Press Release</option>
                  <option value="Product Milestone">Product Milestone</option>
                  <option value="Events">Events</option>
                  <option value="Corporate">Corporate</option>
                </select>
              </div>
              <textarea required rows={2} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder="Short summary / excerpt *" className="w-full rounded-lg border border-slate-300 p-3 text-sm" />
              <textarea required rows={6} value={contentHtml} onChange={(e) => setContentHtml(e.target.value)} placeholder="Body content (plain text or safe HTML like <p>, <h2>, <ul>, <li>, <strong>) *" className="w-full rounded-lg border border-slate-300 p-3 font-mono text-xs" />

              <div className="flex flex-wrap items-center gap-2">
                <input value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} placeholder="Cover image URL" className="min-h-[42px] flex-1 min-w-[200px] rounded-lg border border-slate-300 px-3 text-xs" />
                <label className="btn btn-outline btn-sm cursor-pointer">
                  {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                  Upload Cover
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && uploadCover(e.target.files[0])} />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <input value={readTime} onChange={(e) => setReadTime(e.target.value)} placeholder="3 min read" className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm" />
                <select value={status} onChange={(e) => setStatus(e.target.value as 'draft' | 'published')} className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 text-sm">
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
                <label className="flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium">
                  <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                  Featured
                </label>
              </div>

              <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder="SEO Title (optional)" className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm" />
              <input value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} placeholder="SEO Meta Description (optional)" className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm" />
            </div>

            <button type="submit" disabled={busy} className="btn btn-primary mt-5 w-full">
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
              {busy ? 'Saving...' : editingId ? 'Update Post' : 'Save Post'}
            </button>
          </form>

          <div className="space-y-3">
            <h2 className="m-0 text-lg font-extrabold text-[var(--navy-950)]">Database Posts ({posts.length})</h2>
            {posts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-[var(--muted)]">
                No custom DB posts yet. Published posts added here appear live on <code>/newsroom</code> automatically!
              </div>
            ) : (
              posts.map((p) => (
                <div key={p.id} className="rounded-xl border border-[var(--border)] bg-white p-4 shadow-xs">
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                    <span className={`badge uppercase ${p.status === 'published' ? 'border border-emerald-200 bg-emerald-50 text-emerald-800' : 'border border-amber-200 bg-amber-50 text-amber-800'}`}>
                      {p.status}
                    </span>
                    <div className="flex gap-1.5">
                      <button type="button" onClick={() => loadPost(p)} className="btn btn-outline btn-sm">Edit</button>
                      <button type="button" onClick={() => deletePost(p.id)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700" aria-label={`Delete ${p.title}`}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <strong className="block text-sm text-[var(--navy-950)]">{p.title}</strong>
                  <span className="font-mono text-xs text-[var(--muted)]">/newsroom/{p.slug}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Token Packs */}
      {tab === 'packs' && (
        <div className="grid gap-5 md:grid-cols-2">
          {packEdits.map((pack, idx) => (
            <div key={pack.id} className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-xs">
              <h3 className="m-0 mb-3 text-base font-extrabold text-[var(--navy-950)]">{pack.name}</h3>
              <div className="space-y-3">
                <input value={pack.name} onChange={(e) => { const next = [...packEdits]; next[idx] = { ...pack, name: e.target.value }; setPackEdits(next); }} placeholder="Pack Name" className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm" />
                <div className="grid grid-cols-3 gap-2">
                  <input type="number" min="1" step="1" value={pack.tokens} onChange={(e) => { const next = [...packEdits]; next[idx] = { ...pack, tokens: Number(e.target.value) }; setPackEdits(next); }} placeholder="Tokens" className="min-h-[40px] rounded-lg border border-slate-300 px-2.5 font-mono text-sm" />
                  <input type="number" step="0.01" value={pack.price_usd} onChange={(e) => { const next = [...packEdits]; next[idx] = { ...pack, price_usd: Number(e.target.value) }; setPackEdits(next); }} placeholder="USD" className="min-h-[40px] rounded-lg border border-slate-300 px-2.5 font-mono text-sm" />
                  <input type="number" step="0.01" value={pack.price_inr ?? ''} onChange={(e) => { const next = [...packEdits]; next[idx] = { ...pack, price_inr: e.target.value ? Number(e.target.value) : null }; setPackEdits(next); }} placeholder="INR" className="min-h-[40px] rounded-lg border border-slate-300 px-2.5 font-mono text-sm" />
                </div>
                <input value={pack.price_inr_label} onChange={(e) => { const next = [...packEdits]; next[idx] = { ...pack, price_inr_label: e.target.value }; setPackEdits(next); }} placeholder="INR placeholder label" className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 font-mono text-xs" />
                <input value={pack.description} onChange={(e) => { const next = [...packEdits]; next[idx] = { ...pack, description: e.target.value }; setPackEdits(next); }} placeholder="Description" className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm" />
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input type="checkbox" checked={pack.is_active} onChange={(e) => { const next = [...packEdits]; next[idx] = { ...pack, is_active: e.target.checked }; setPackEdits(next); }} />
                  Active (visible in Buy Tokens)
                </label>
              </div>
              <button type="button" disabled={busy} onClick={() => savePack(pack)} className="btn btn-primary btn-sm mt-4">
                <Save size={14} /> Save Pack
              </button>
            </div>
          ))}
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
                      <label className="mb-1 block text-xs font-bold text-[var(--ink)]">Coin / Token</label>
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
                        placeholder="e.g. BEP20 (BSC) or TRC20"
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
                  <button type="button" disabled={busy} onClick={() => saveSetting(s)} className="btn btn-primary btn-sm mt-5">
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

