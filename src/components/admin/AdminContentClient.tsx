'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ExternalLink, Loader2, Plus, Save, Tag, Trash2, Upload } from 'lucide-react';
import { countWords, estimateReadTime, parseTags, slugify } from '@/lib/sanitize';

export interface CmsPost {
  id: string;
  slug: string;
  title: string;
  category: string;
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

  // Blog post editor state (Title, Description, Body, Cover, Tags only)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingSlug, setEditingSlug] = useState('');
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [contentHtml, setContentHtml] = useState('');
  const [coverUrl, setCoverUrl] = useState('/assets/news-hero.jpg');
  const [tagsInput, setTagsInput] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('published');

  // Editable packs / payment state
  const [packEdits, setPackEdits] = useState<CmsPack[]>(packs);
  const [settingEdits, setSettingEdits] = useState<CmsPaymentSetting[]>(settings);

  const previewTags = parseTags(tagsInput);
  const wordCount = countWords(contentHtml);
  const autoReadTime = estimateReadTime(contentHtml);
  const previewSlug = editingId && editingSlug ? editingSlug : slugify(title) || 'your-blog-title';

  const resetPostForm = () => {
    setEditingId(null);
    setEditingSlug('');
    setTitle('');
    setExcerpt('');
    setContentHtml('');
    setCoverUrl('/assets/news-hero.jpg');
    setTagsInput('');
    setStatus('published');
  };

  const loadPost = (p: CmsPost) => {
    setEditingId(p.id);
    setEditingSlug(p.slug);
    setTitle(p.title);
    setExcerpt(p.excerpt);
    setContentHtml(p.content_html);
    setCoverUrl(p.cover_url || '/assets/news-hero.jpg');
    setTagsInput(p.category || '');
    setStatus(p.status);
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
          excerpt,
          content_html: contentHtml,
          cover_url: coverUrl,
          tags: tagsInput,
          status,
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
          Share Packs ({packEdits.length})
        </button>
        <button type="button" onClick={() => setTab('payments')} className={`pill ${tab === 'payments' ? 'active' : ''}`}>
          Payment Details
        </button>
      </div>

      {/* Newsroom CMS */}
      {tab === 'newsroom' && (
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <form onSubmit={savePost} className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-xs">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div>
                <h2 className="m-0 text-lg font-extrabold text-[var(--navy-950)]">
                  {editingId ? 'Edit Blog Post' : 'Create Blog Post'}
                </h2>
                <p className="m-0 mt-0.5 text-xs text-[var(--muted)]">
                  SEO slug, meta tags, JSON-LD, reading time &amp; sitemap generate automatically.
                </p>
              </div>
              {editingId && (
                <button type="button" onClick={resetPostForm} className="btn btn-outline btn-sm">New Post</button>
              )}
            </div>

            <div className="space-y-4">
              {/* 1. Title */}
              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-bold text-[var(--ink)]">
                  <label htmlFor="blog-title">Title *</label>
                  <span className={`font-mono font-medium ${title.length > 60 ? 'text-amber-600' : 'text-[var(--muted)]'}`}>
                    {title.length} / 60 SEO ideal
                  </span>
                </div>
                <input
                  id="blog-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Write a clear, keyword-rich blog title..."
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 text-sm outline-none focus:border-[var(--blue-600)]"
                />
              </div>

              {/* 2. Description */}
              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-bold text-[var(--ink)]">
                  <label htmlFor="blog-desc">Description *</label>
                  <span className={`font-mono font-medium ${excerpt.length > 160 ? 'text-amber-600' : 'text-[var(--muted)]'}`}>
                    {excerpt.length} / 160 SEO ideal
                  </span>
                </div>
                <textarea
                  id="blog-desc"
                  required
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Short summary (shown on Google search & social link preview)..."
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-[var(--blue-600)]"
                />
              </div>

              {/* 3. Body */}
              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-bold text-[var(--ink)]">
                  <label htmlFor="blog-body">Body *</label>
                  <span className="font-mono font-medium text-[var(--muted)]">
                    {wordCount} words · {autoReadTime}
                  </span>
                </div>
                <textarea
                  id="blog-body"
                  required
                  rows={7}
                  value={contentHtml}
                  onChange={(e) => setContentHtml(e.target.value)}
                  placeholder="Write your full article here (plain text paragraphs or HTML like <h2>, <p>, <ul>, <li>, <strong>)..."
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-[var(--blue-600)]"
                />
              </div>

              {/* 4. Upload Cover */}
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--ink)]">Cover Image</label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    placeholder="Cover image URL or upload →"
                    className="min-h-[42px] min-w-[200px] flex-1 rounded-lg border border-slate-300 px-3 text-xs outline-none focus:border-[var(--blue-600)]"
                  />
                  <label className="btn btn-outline btn-sm cursor-pointer">
                    {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                    Upload Cover
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) => e.target.files?.[0] && uploadCover(e.target.files[0])}
                    />
                  </label>
                </div>
                {coverUrl && (
                  <div className="mt-2.5 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                    <img
                      src={coverUrl}
                      alt="Cover preview"
                      className="h-36 w-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* 5. Tags */}
              <div>
                <label htmlFor="blog-tags" className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]">
                  <Tag size={13} className="text-[var(--blue-600)]" />
                  Tags (SEO Keywords, comma-separated)
                </label>
                <input
                  id="blog-tags"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="e.g. LPDDR6, DRAM, AI Memory, Semiconductor"
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3.5 text-sm outline-none focus:border-[var(--blue-600)]"
                />
                {previewTags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {previewTags.map((t) => (
                      <span key={t} className="badge badge-info text-[11px]">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Live Google Search Snippet Preview */}
              {(title.trim() || excerpt.trim()) && (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <div className="mb-1.5 text-[10px] font-bold tracking-wider text-[var(--muted)] uppercase">
                    Google Search Preview
                  </div>
                  <div className="text-xs text-emerald-700">
                    https://ymtcxmt.online/newsroom/{previewSlug}
                  </div>
                  <div className="mt-0.5 truncate text-[15px] font-bold text-[#1a0dab]">
                    {(title.trim() || 'Your Blog Post Title').slice(0, 65)}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#4d5156]">
                    {(excerpt.trim() || 'Your short description appears here on Google...').slice(0, 160)}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
                aria-label="Publish status"
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-[var(--ink)]"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
              <button type="submit" disabled={busy} className="btn btn-primary flex-1">
                {busy ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                {busy ? 'Saving...' : editingId ? 'Update Blog' : 'Publish Blog'}
              </button>
            </div>
          </form>

          <div className="space-y-3">
            <h2 className="m-0 text-lg font-extrabold text-[var(--navy-950)]">Published &amp; Draft Blogs ({posts.length})</h2>
            {posts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-[var(--muted)]">
                No blog posts yet. Published posts appear automatically on <code>/newsroom</code>, <code>/sitemap.xml</code>, and <code>/llms.txt</code>!
              </div>
            ) : (
              posts.map((p) => {
                const pTags = parseTags(p.category);
                return (
                  <div key={p.id} className="rounded-xl border border-[var(--border)] bg-white p-4 shadow-xs">
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <span className={`badge uppercase ${p.status === 'published' ? 'border border-emerald-200 bg-emerald-50 text-emerald-800' : 'border border-amber-200 bg-amber-50 text-amber-800'}`}>
                        {p.status}
                      </span>
                      <div className="flex gap-1.5">
                        {p.status === 'published' && (
                          <a
                            href={`/newsroom/${p.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--blue-600)]"
                            aria-label={`Open ${p.title}`}
                          >
                            <ExternalLink size={14} />
                          </a>
                        )}
                        <button type="button" onClick={() => loadPost(p)} className="btn btn-outline btn-sm">Edit</button>
                        <button type="button" onClick={() => deletePost(p.id)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700" aria-label={`Delete ${p.title}`}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <strong className="block text-sm text-[var(--navy-950)]">{p.title}</strong>
                    <span className="block font-mono text-xs text-[var(--muted)]">/newsroom/{p.slug}</span>
                    {pTags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {pTags.map((t) => (
                          <span key={t} className="rounded-md bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--muted)]">
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Share Packs */}
      {tab === 'packs' && (
        <div className="grid gap-5 md:grid-cols-2">
          {packEdits.map((pack, idx) => (
            <div key={pack.id} className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-xs">
              <h3 className="m-0 mb-3 text-base font-extrabold text-[var(--navy-950)]">{pack.name}</h3>
              <div className="space-y-3">
                <input value={pack.name} onChange={(e) => { const next = [...packEdits]; next[idx] = { ...pack, name: e.target.value }; setPackEdits(next); }} placeholder="Pack Name" className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm" />
                <div className="grid grid-cols-3 gap-2">
                  <input type="number" min="1" step="1" value={pack.tokens} onChange={(e) => { const next = [...packEdits]; next[idx] = { ...pack, tokens: Number(e.target.value) }; setPackEdits(next); }} placeholder="Shares" className="min-h-[40px] rounded-lg border border-slate-300 px-2.5 font-mono text-sm" />
                  <input type="number" step="0.01" value={pack.price_usd} onChange={(e) => { const next = [...packEdits]; next[idx] = { ...pack, price_usd: Number(e.target.value) }; setPackEdits(next); }} placeholder="USD" className="min-h-[40px] rounded-lg border border-slate-300 px-2.5 font-mono text-sm" />
                  <input type="number" step="0.01" value={pack.price_inr ?? ''} onChange={(e) => { const next = [...packEdits]; next[idx] = { ...pack, price_inr: e.target.value ? Number(e.target.value) : null }; setPackEdits(next); }} placeholder="INR" className="min-h-[40px] rounded-lg border border-slate-300 px-2.5 font-mono text-sm" />
                </div>
                <input value={pack.price_inr_label} onChange={(e) => { const next = [...packEdits]; next[idx] = { ...pack, price_inr_label: e.target.value }; setPackEdits(next); }} placeholder="INR placeholder label" className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 font-mono text-xs" />
                <input value={pack.description} onChange={(e) => { const next = [...packEdits]; next[idx] = { ...pack, description: e.target.value }; setPackEdits(next); }} placeholder="Description" className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm" />
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input type="checkbox" checked={pack.is_active} onChange={(e) => { const next = [...packEdits]; next[idx] = { ...pack, is_active: e.target.checked }; setPackEdits(next); }} />
                  Active (visible in Buy Shares)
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

