'use client';

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Bold,
  Code2,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Pencil,
  Plus,
  Quote,
  Redo2,
  Save,
  Search,
  Strikethrough,
  Tag,
  Trash2,
  Underline,
  Undo2,
  Upload,
  X,
  Youtube,
} from 'lucide-react';
import {
  countWords,
  estimateReadTime,
  extractYouTubeEmbedUrl,
  parseTags,
  slugify,
} from '@/lib/sanitize';

export interface BlogPostRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content_html: string;
  cover_url: string;
  read_time: string;
  status: 'draft' | 'published';
  published_at: string | null;
  created_at: string;
  updated_at?: string;
}

type ModalKind = null | 'link' | 'image' | 'youtube' | 'embed';

export function BlogEditorClient({ posts }: { posts: BlogPostRow[] }) {
  const router = useRouter();
  const editorRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);

  const [view, setView] = useState<'list' | 'editor'>('list');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Editor fields
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingSlug, setEditingSlug] = useState('');
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [html, setHtml] = useState('');
  const [editorMode, setEditorMode] = useState<'visual' | 'html'>('visual');
  const [coverUrl, setCoverUrl] = useState('/assets/news-hero.jpg');
  const [tagsInput, setTagsInput] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('published');

  // UI states
  const [busy, setBusy] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  // Modal states
  const [modal, setModal] = useState<ModalKind>(null);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [imgUrl, setImgUrl] = useState('');
  const [imgAlt, setImgAlt] = useState('');
  const [imgCaption, setImgCaption] = useState('');
  const [ytInput, setYtInput] = useState('');
  const [embedCode, setEmbedCode] = useState('');

  const publishedCount = useMemo(() => posts.filter((p) => p.status === 'published').length, [posts]);
  const draftCount = posts.length - publishedCount;

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      const matchStatus = statusFilter === 'all' || p.status === statusFilter;
      const hay = `${p.title} ${p.excerpt} ${p.category} ${p.slug}`.toLowerCase();
      return matchStatus && (!q || hay.includes(q));
    });
  }, [posts, statusFilter, searchQuery]);

  const previewTags = parseTags(tagsInput);
  const words = countWords(html);
  const readTime = estimateReadTime(html);
  const previewSlug = editingId && editingSlug ? editingSlug : slugify(title) || 'your-article-slug';

  // Keep contentEditable synced when opening editor or toggling Visual mode
  useEffect(() => {
    if (view === 'editor' && editorMode === 'visual' && editorRef.current) {
      if (editorRef.current.innerHTML !== html) {
        editorRef.current.innerHTML = html;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, editorMode, editingId]);

  const syncHtmlFromEditor = useCallback(() => {
    if (editorRef.current) {
      setHtml(editorRef.current.innerHTML);
    }
  }, []);

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const sel = window.getSelection();
    if (!sel) return;
    if (savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    } else {
      const range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    }
  };

  const exec = (cmd: string, value?: string) => {
    if (editorMode !== 'visual') return;
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    syncHtmlFromEditor();
  };

  const insertHtmlAtCursor = (snippet: string) => {
    if (editorMode === 'html') {
      setHtml((prev) => `${prev}\n${snippet}\n`);
      return;
    }
    restoreSelection();
    document.execCommand('insertHTML', false, `${snippet}<p><br /></p>`);
    syncHtmlFromEditor();
  };

  const openModal = (kind: ModalKind) => {
    saveSelection();
    setLinkUrl(''); setLinkText('');
    setImgUrl(''); setImgAlt(''); setImgCaption('');
    setYtInput('');
    setEmbedCode('');
    setModal(kind);
  };

  const uploadMediaFile = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/admin/content/media', { method: 'POST', body: fd });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: 'err', msg: data.error || 'Image upload failed.' });
      return null;
    }
    return data.url as string;
  };

  const handleCoverUpload = async (file: File) => {
    setUploadingCover(true);
    setFeedback(null);
    const url = await uploadMediaFile(file);
    setUploadingCover(false);
    if (url) {
      setCoverUrl(url);
      setFeedback({ type: 'ok', msg: 'Cover image uploaded!' });
    }
  };

  const handleInlineImageUpload = async (file: File) => {
    setUploadingInline(true);
    const url = await uploadMediaFile(file);
    setUploadingInline(false);
    if (url) setImgUrl(url);
  };

  const startNewArticle = () => {
    setEditingId(null);
    setEditingSlug('');
    setTitle('');
    setExcerpt('');
    setHtml('<p></p>');
    setEditorMode('visual');
    setCoverUrl('/assets/news-hero.jpg');
    setTagsInput('');
    setStatus('published');
    setFeedback(null);
    setView('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const editArticle = (p: BlogPostRow) => {
    setEditingId(p.id);
    setEditingSlug(p.slug);
    setTitle(p.title);
    setExcerpt(p.excerpt);
    setHtml(p.content_html || '');
    setEditorMode('visual');
    setCoverUrl(p.cover_url || '/assets/news-hero.jpg');
    setTagsInput(p.category || '');
    setStatus(p.status);
    setFeedback(null);
    setView('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveArticle = async (e: FormEvent) => {
    e.preventDefault();
    const currentHtml = editorMode === 'visual' ? editorRef.current?.innerHTML || html : html;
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
          content_html: currentHtml,
          cover_url: coverUrl,
          tags: tagsInput,
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: data.error || 'Could not save article.' });
      } else {
        setFeedback({
          type: 'ok',
          msg: editingId ? 'Article updated successfully!' : 'Article published successfully!',
        });
        setView('list');
        router.refresh();
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Network error. Please try again.' });
    } finally {
      setBusy(false);
    }
  };

  const togglePublishStatus = async (p: BlogPostRow) => {
    setTogglingId(p.id);
    setFeedback(null);
    const nextStatus = p.status === 'published' ? 'draft' : 'published';
    try {
      const res = await fetch('/api/admin/content/newsroom', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: p.id,
          title: p.title,
          excerpt: p.excerpt,
          content_html: p.content_html,
          cover_url: p.cover_url,
          tags: p.category || '',
          status: nextStatus,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFeedback({ type: 'err', msg: data.error || 'Could not update status.' });
      } else {
        setFeedback({
          type: 'ok',
          msg: nextStatus === 'published' ? 'Article is now Published!' : 'Moved article to Draft.',
        });
        router.refresh();
      }
    } finally {
      setTogglingId(null);
    }
  };

  const deleteArticle = async (p: BlogPostRow) => {
    if (!window.confirm(`Delete "${p.title}" permanently?`)) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/content/newsroom?id=${encodeURIComponent(p.id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setFeedback({ type: 'ok', msg: 'Article deleted.' });
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setFeedback({ type: 'err', msg: data.error || 'Could not delete article.' });
    }
  };

  const handleInsertLink = () => {
    const url = linkUrl.trim();
    if (!url || !/^https?:\/\//i.test(url)) return;
    const safeUrl = url.replace(/"/g, '&quot;');
    const safeText = (linkText.trim() || url).replace(/</g, '&lt;').replace(/>/g, '&gt;');
    insertHtmlAtCursor(`<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeText}</a>`);
    setModal(null);
  };

  const handleInsertImage = () => {
    const url = imgUrl.trim();
    if (!url) return;
    const safeUrl = url.replace(/"/g, '&quot;');
    const safeAlt = imgAlt.trim().replace(/"/g, '&quot;');
    const caption = imgCaption.trim().replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const snippet = caption
      ? `<figure><img src="${safeUrl}" alt="${safeAlt}" loading="lazy" /><figcaption>${caption}</figcaption></figure>`
      : `<img src="${safeUrl}" alt="${safeAlt}" loading="lazy" />`;
    insertHtmlAtCursor(snippet);
    setModal(null);
  };

  const handleInsertYouTube = () => {
    const embedUrl = extractYouTubeEmbedUrl(ytInput);
    if (!embedUrl) return;
    insertHtmlAtCursor(
      `<div class="blog-embed"><iframe src="${embedUrl}" title="YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen="true"></iframe></div>`
    );
    setModal(null);
  };

  const handleInsertEmbed = () => {
    const code = embedCode.trim();
    if (!code) return;
    // Wrap standalone iframe inside responsive 16:9 container
    const snippet =
      /<iframe\b/i.test(code) && !/blog-embed/i.test(code)
        ? `<div class="blog-embed">${code}</div>`
        : code;
    insertHtmlAtCursor(snippet);
    setModal(null);
  };

  const ytPreviewUrl = extractYouTubeEmbedUrl(ytInput);

  const tbBtn =
    'inline-flex h-9 min-w-[36px] items-center justify-center rounded-md border border-transparent px-2 text-[var(--ink)] transition hover:border-[var(--border)] hover:bg-[var(--blue-50)] hover:text-[var(--blue-600)]';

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

      {/* ============================================================
          VIEW 1: ALL ARTICLES DASHBOARD
          ============================================================ */}
      {view === 'list' && (
        <div className="space-y-6">
          {/* KPIs */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--border)] bg-white p-5 shadow-xs">
              <div className="text-xs font-bold tracking-wider text-[var(--muted)] uppercase">Total Articles</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-[var(--navy-950)]">{posts.length}</div>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-white p-5 shadow-xs">
              <div className="text-xs font-bold tracking-wider text-[var(--muted)] uppercase">Published Live</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-700">{publishedCount}</div>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-white p-5 shadow-xs">
              <div className="text-xs font-bold tracking-wider text-[var(--muted)] uppercase">Drafts</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-amber-600">{draftCount}</div>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'published', 'draft'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`pill uppercase ${statusFilter === s ? 'active' : ''}`}
                >
                  {s} ({s === 'all' ? posts.length : s === 'published' ? publishedCount : draftCount})
                </button>
              ))}
            </div>

            <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
              <div className="relative min-w-[200px] flex-1 sm:flex-none">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles..."
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-[var(--blue-600)]"
                />
              </div>
              <button type="button" onClick={startNewArticle} className="btn btn-primary">
                <Plus size={16} /> Write New Article
              </button>
            </div>
          </div>

          {/* Article Cards */}
          {filteredPosts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <FileText size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="m-0 mb-4 text-sm font-medium text-[var(--muted)]">
                {posts.length === 0
                  ? 'No articles yet. Create your first SEO-ready blog article!'
                  : 'No articles match your filter.'}
              </p>
              {posts.length === 0 && (
                <button type="button" onClick={startNewArticle} className="btn btn-primary btn-sm">
                  <Plus size={15} /> Write First Article
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredPosts.map((p) => {
                const pTags = parseTags(p.category);
                const dt = p.published_at || p.created_at;
                return (
                  <article
                    key={p.id}
                    className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-white p-4 shadow-xs transition hover:border-[var(--blue-400)] sm:flex-row sm:items-center"
                  >
                    <div className="h-32 w-full shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] sm:h-24 sm:w-36">
                      <img
                        src={p.cover_url || '/assets/news-hero.jpg'}
                        alt={p.title}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span
                          className={`badge uppercase ${
                            p.status === 'published'
                              ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                        >
                          {p.status}
                        </span>
                        <span className="text-xs text-[var(--muted)]">
                          {new Date(dt).toLocaleDateString()} · {p.read_time || '3 min read'}
                        </span>
                      </div>
                      <h3 className="m-0 truncate text-base font-extrabold text-[var(--navy-950)]">
                        {p.title}
                      </h3>
                      <p className="m-0 mt-0.5 line-clamp-1 text-xs text-[var(--muted)]">{p.excerpt}</p>
                      {pTags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {pTags.slice(0, 5).map((t) => (
                            <span
                              key={t}
                              className="rounded-md bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--muted)]"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                      {p.status === 'published' && (
                        <a
                          href={`/newsroom/${p.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline btn-sm"
                          title="Open live article"
                        >
                          <ExternalLink size={14} /> View
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => editArticle(p)}
                        className="btn btn-primary btn-sm"
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        disabled={togglingId === p.id}
                        onClick={() => togglePublishStatus(p)}
                        className="btn btn-outline btn-sm"
                      >
                        {togglingId === p.id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Globe size={14} />
                        )}
                        {p.status === 'published' ? 'Draft' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteArticle(p)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                        aria-label={`Delete ${p.title}`}
                        title="Delete article"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          VIEW 2: WORDPRESS-STYLE RICH BLOG EDITOR
          ============================================================ */}
      {view === 'editor' && (
        <form onSubmit={saveArticle}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setView('list')}
              className="inline-flex min-h-[42px] items-center gap-2 text-sm font-semibold text-[var(--blue-600)] hover:text-[var(--navy-900)]"
            >
              <ArrowLeft size={16} /> Back to All Articles
            </button>
            <div className="flex flex-wrap items-center gap-2">
              {editingId && status === 'published' && (
                <a
                  href={`/newsroom/${editingSlug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  <Eye size={15} /> View Live
                </a>
              )}
              <button type="submit" disabled={busy} className="btn btn-primary btn-sm">
                {busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                {busy ? 'Saving...' : editingId ? 'Update Article' : 'Publish Article'}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            {/* Left Main Writing Canvas — Full Wide WordPress Layout */}
            <div className="min-w-0 flex-1 space-y-4">
              <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xs sm:p-7">
                {/* Title */}
                <div className="mb-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[var(--ink)]">
                    <label htmlFor="wp-title">Title *</label>
                    <span className={`font-mono font-medium ${title.length > 260 ? 'text-amber-600' : 'text-[var(--muted)]'}`}>
                      {title.length} / 300
                    </span>
                  </div>
                  <textarea
                    id="wp-title"
                    required
                    rows={2}
                    maxLength={300}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Write your article title..."
                    className="w-full resize-none rounded-xl border border-slate-300 px-4 py-3 text-xl font-extrabold leading-snug text-[var(--navy-950)] outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
                  />
                </div>

                {/* Description */}
                <div className="mb-5">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[var(--ink)]">
                    <label htmlFor="wp-desc">Description (SEO Summary) *</label>
                    <span className={`font-mono font-medium ${excerpt.length > 160 ? 'text-amber-600' : 'text-[var(--muted)]'}`}>
                      {excerpt.length} / 160 SEO ideal
                    </span>
                  </div>
                  <textarea
                    id="wp-desc"
                    required
                    rows={3}
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="Short description shown on Google search and social shares..."
                    className="w-full rounded-xl border border-slate-300 p-3.5 text-sm leading-relaxed outline-none focus:border-[var(--blue-600)] focus:ring-2 focus:ring-[#005CB9]/15"
                  />
                </div>

                {/* WordPress-Style Rich Editor */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[var(--ink)]">
                    <span>Article Body *</span>
                    <span className="font-mono font-medium text-[var(--muted)]">
                      {words} words · {readTime}
                    </span>
                  </div>

                  {/* Sticky Formatting & Embed Toolbar */}
                  <div className="sticky top-[var(--header-h)] z-20 flex flex-wrap items-center gap-0.5 rounded-t-xl border border-slate-300 bg-[var(--surface)] p-2 shadow-xs">
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('undo')} className={tbBtn} title="Undo">
                      <Undo2 size={15} />
                    </button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('redo')} className={tbBtn} title="Redo">
                      <Redo2 size={15} />
                    </button>

                    <span className="mx-1 h-5 w-px bg-slate-300" />

                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('formatBlock', '<p>')} className={`${tbBtn} text-xs font-bold`} title="Normal Paragraph">
                      P
                    </button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('formatBlock', '<h2>')} className={tbBtn} title="Heading 2 (H2)">
                      <Heading2 size={16} />
                    </button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('formatBlock', '<h3>')} className={tbBtn} title="Heading 3 (H3)">
                      <Heading3 size={16} />
                    </button>

                    <span className="mx-1 h-5 w-px bg-slate-300" />

                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('bold')} className={tbBtn} title="Bold">
                      <Bold size={15} />
                    </button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('italic')} className={tbBtn} title="Italic">
                      <Italic size={15} />
                    </button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('underline')} className={tbBtn} title="Underline">
                      <Underline size={15} />
                    </button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('strikeThrough')} className={tbBtn} title="Strikethrough">
                      <Strikethrough size={15} />
                    </button>

                    <span className="mx-1 h-5 w-px bg-slate-300" />

                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('justifyLeft')} className={tbBtn} title="Align Left">
                      <AlignLeft size={15} />
                    </button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('justifyCenter')} className={tbBtn} title="Align Center">
                      <AlignCenter size={15} />
                    </button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('justifyRight')} className={tbBtn} title="Align Right">
                      <AlignRight size={15} />
                    </button>

                    <span className="mx-1 h-5 w-px bg-slate-300" />

                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('insertUnorderedList')} className={tbBtn} title="Bullet List">
                      <List size={15} />
                    </button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('insertOrderedList')} className={tbBtn} title="Numbered List">
                      <ListOrdered size={15} />
                    </button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('formatBlock', '<blockquote>')} className={tbBtn} title="Quote">
                      <Quote size={15} />
                    </button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('insertHorizontalRule')} className={tbBtn} title="Divider Line">
                      <Minus size={15} />
                    </button>

                    <span className="mx-1 h-5 w-px bg-slate-300" />

                    {/* Media & Embed Buttons */}
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => openModal('link')}
                      className={`${tbBtn} gap-1 text-xs font-semibold`}
                      title="Insert Link"
                    >
                      <Link2 size={15} /> Link
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => openModal('image')}
                      className={`${tbBtn} gap-1 text-xs font-semibold`}
                      title="Insert Image inside article"
                    >
                      <ImagePlus size={15} /> Image
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => openModal('youtube')}
                      className={`${tbBtn} gap-1 text-xs font-semibold text-red-600`}
                      title="Embed YouTube Video"
                    >
                      <Youtube size={16} /> YouTube
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => openModal('embed')}
                      className={`${tbBtn} gap-1 text-xs font-semibold`}
                      title="Insert Embed / HTML Tag"
                    >
                      <Code2 size={15} /> Embed
                    </button>

                    <div className="ml-auto flex items-center gap-1 pl-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (editorMode === 'visual') syncHtmlFromEditor();
                          setEditorMode(editorMode === 'visual' ? 'html' : 'visual');
                        }}
                        className={`rounded-md border px-2.5 py-1 text-xs font-bold transition ${
                          editorMode === 'html'
                            ? 'border-[var(--navy-900)] bg-[var(--navy-900)] text-white'
                            : 'border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--blue-500)]'
                        }`}
                      >
                        {editorMode === 'visual' ? 'HTML' : 'Visual'}
                      </button>
                    </div>
                  </div>

                  {/* Writing Area */}
                  {editorMode === 'visual' ? (
                    <div
                      ref={editorRef}
                      contentEditable
                      suppressContentEditableWarning
                      onInput={syncHtmlFromEditor}
                      onBlur={saveSelection}
                      className="blog-content min-h-[580px] w-full rounded-b-xl border border-t-0 border-slate-300 bg-white p-6 outline-none focus:border-[var(--blue-600)] sm:p-8"
                      aria-label="Rich article editor"
                    />
                  ) : (
                    <textarea
                      value={html}
                      onChange={(e) => setHtml(e.target.value)}
                      rows={24}
                      className="min-h-[580px] w-full rounded-b-xl border border-t-0 border-slate-300 bg-slate-950 p-5 font-mono text-xs leading-relaxed text-slate-100 outline-none"
                      aria-label="HTML source editor"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Right Sidebar Settings (Compact 320px WordPress Sidebar) */}
            <aside className="w-full shrink-0 space-y-4 lg:sticky lg:top-[calc(var(--header-h)+16px)] lg:w-[320px]">
              {/* Publish Box */}
              <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xs">
                <h3 className="m-0 mb-3 text-sm font-extrabold text-[var(--navy-950)]">Publish</h3>
                <label htmlFor="wp-status" className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                  Visibility Status
                </label>
                <select
                  id="wp-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
                  className="mb-4 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-[var(--ink)]"
                >
                  <option value="published">Published (Live on site)</option>
                  <option value="draft">Draft (Hidden)</option>
                </select>
                <button type="submit" disabled={busy} className="btn btn-primary w-full">
                  {busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  {busy ? 'Saving...' : editingId ? 'Update Article' : 'Publish Article'}
                </button>
              </div>

              {/* Cover Image */}
              <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xs">
                <h3 className="m-0 mb-3 text-sm font-extrabold text-[var(--navy-950)]">Cover Image</h3>
                {coverUrl && (
                  <div className="mb-3 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                    <img src={coverUrl} alt="Cover preview" className="h-36 w-full object-cover" />
                  </div>
                )}
                <input
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="Cover image URL"
                  className="mb-2.5 min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-xs outline-none focus:border-[var(--blue-600)]"
                />
                <label className="btn btn-outline btn-sm w-full cursor-pointer">
                  {uploadingCover ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                  {uploadingCover ? 'Uploading...' : 'Upload Cover'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => e.target.files?.[0] && handleCoverUpload(e.target.files[0])}
                  />
                </label>
              </div>

              {/* SEO Tags */}
              <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xs">
                <h3 className="m-0 mb-2 flex items-center gap-1.5 text-sm font-extrabold text-[var(--navy-950)]">
                  <Tag size={14} className="text-[var(--blue-600)]" /> Tags (SEO Keywords)
                </h3>
                <input
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="LPDDR6, DRAM, AI Memory, SSD"
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-[var(--blue-600)]"
                />
                {previewTags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {previewTags.map((t) => (
                      <span key={t} className="badge badge-info text-[11px]">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Live Google Preview */}
              <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xs">
                <div className="mb-2 text-[10px] font-bold tracking-wider text-[var(--muted)] uppercase">
                  Google Search Preview
                </div>
                <div className="truncate text-[11px] text-emerald-700">
                  https://ymtcxmt.online/newsroom/{previewSlug}
                </div>
                <div className="mt-0.5 line-clamp-2 text-[15px] font-bold text-[#1a0dab]">
                  {(title.trim() || 'Your Article Title').slice(0, 120)}
                </div>
                <div className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#4d5156]">
                  {(excerpt.trim() || 'Your short description appears here on Google search...').slice(0, 160)}
                </div>
              </div>
            </aside>
          </div>
        </form>
      )}

      {/* ============================================================
          MEDIA & EMBED INSERT MODALS
          ============================================================ */}
      {modal && (
        <div
          className="fixed inset-0 z-[220] flex items-center justify-center bg-[#0B1A47]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 className="m-0 text-lg font-extrabold text-[var(--navy-950)]">
                {modal === 'link' && 'Insert Link'}
                {modal === 'image' && 'Insert Image Inside Article'}
                {modal === 'youtube' && 'Embed YouTube Video'}
                {modal === 'embed' && 'Insert Embed / HTML Code'}
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)]"
              >
                <X size={16} />
              </button>
            </div>

            {modal === 'link' && (
              <div className="space-y-3">
                <input
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                  placeholder="Clickable text (optional)"
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                <button type="button" onClick={handleInsertLink} className="btn btn-primary w-full">
                  Insert Link
                </button>
              </div>
            )}

            {modal === 'image' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={imgUrl}
                    onChange={(e) => setImgUrl(e.target.value)}
                    placeholder="Paste image URL or upload →"
                    className="min-h-[42px] min-w-[200px] flex-1 rounded-lg border border-slate-300 px-3 text-xs"
                  />
                  <label className="btn btn-outline btn-sm cursor-pointer">
                    {uploadingInline ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                    Upload
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) => e.target.files?.[0] && handleInlineImageUpload(e.target.files[0])}
                    />
                  </label>
                </div>
                {imgUrl && (
                  <img src={imgUrl} alt="Preview" className="max-h-40 w-full rounded-lg border border-[var(--border)] object-contain bg-[var(--surface)]" />
                )}
                <input
                  value={imgAlt}
                  onChange={(e) => setImgAlt(e.target.value)}
                  placeholder="Alt text (important for Google SEO!)"
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  value={imgCaption}
                  onChange={(e) => setImgCaption(e.target.value)}
                  placeholder="Caption below image (optional)"
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                <button type="button" disabled={!imgUrl.trim()} onClick={handleInsertImage} className="btn btn-primary w-full">
                  Insert Image
                </button>
              </div>
            )}

            {modal === 'youtube' && (
              <div className="space-y-3">
                <p className="m-0 text-xs text-[var(--muted)]">
                  Paste any YouTube link (<code>watch?v=...</code>, <code>youtu.be/...</code>, <code>shorts/...</code>) or iframe code.
                </p>
                <input
                  value={ytInput}
                  onChange={(e) => setYtInput(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                {ytPreviewUrl && (
                  <div className="overflow-hidden rounded-xl border border-[var(--border)] aspect-video">
                    <iframe src={ytPreviewUrl} title="YouTube preview" className="h-full w-full border-0" />
                  </div>
                )}
                {ytInput.trim() && !ytPreviewUrl && (
                  <p className="m-0 text-xs font-medium text-red-600">
                    Could not recognize a valid YouTube URL.
                  </p>
                )}
                <button type="button" disabled={!ytPreviewUrl} onClick={handleInsertYouTube} className="btn btn-primary w-full">
                  Embed YouTube Video
                </button>
              </div>
            )}

            {modal === 'embed' && (
              <div className="space-y-3">
                <p className="m-0 text-xs text-[var(--muted)]">
                  Paste any safe embed snippet (<strong>Vimeo, Google Maps, Spotify, CodePen, Loom, Twitter/X, Instagram, Google Docs</strong>). Unsafe scripts are automatically stripped on save.
                </p>
                <textarea
                  rows={5}
                  value={embedCode}
                  onChange={(e) => setEmbedCode(e.target.value)}
                  placeholder='<iframe src="https://player.vimeo.com/video/..." ...></iframe>'
                  className="w-full rounded-lg border border-slate-300 p-3 font-mono text-xs"
                />
                <button type="button" disabled={!embedCode.trim()} onClick={handleInsertEmbed} className="btn btn-primary w-full">
                  Insert Embed
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

