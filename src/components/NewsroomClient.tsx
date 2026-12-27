'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Check, Copy, Search } from 'lucide-react';
import { type NewsArticle } from '@/lib/content';
import { SITE } from '@/lib/site';

interface NewsroomClientProps {
  articles: NewsArticle[];
}

export function NewsroomClient({ articles }: NewsroomClientProps) {
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');
  const [copied, setCopied] = useState(false);

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of articles) {
      for (const t of a.tags || []) {
        counts.set(t, (counts.get(t) || 0) + 1);
      }
    }
    return ['All', ...Array.from(counts.keys()).slice(0, 8)];
  }, [articles]);

  const featured = useMemo(
    () => articles.find((a) => a.featured) || articles[0],
    [articles]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = articles.filter((a) => {
      const tags = a.tags || [];
      const matchTag = selectedTag === 'All' || tags.includes(selectedTag);
      const hay = `${a.title} ${tags.join(' ')} ${a.excerpt} ${a.content.join(' ')}`.toLowerCase();
      return matchTag && (!q || hay.includes(q));
    });
    return [...list].sort((a, b) =>
      sort === 'oldest' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)
    );
  }, [articles, selectedTag, query, sort]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.pressEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="flex-1 bg-[var(--surface)]">
      {/* Newsroom Hero Banner (Exact Preserved Style) */}
      <section className="news-hero">
        <img src="/assets/news-hero.jpg" alt="" className="news-hero-bg" aria-hidden="true" fetchPriority="high" decoding="async" />
        <div className="news-hero-overlay" aria-hidden="true" />
        <div className="site-container">
          <div className="news-hero-inner">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-400/15 px-3 py-1 text-xs font-semibold tracking-wider text-sky-200 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
              Official Press &amp; Updates
            </div>
            <h1 className="m-0 mb-4 text-[clamp(30px,4.2vw,48px)] leading-tight font-extrabold tracking-tight text-white">
              Newsroom
            </h1>
            <p className="m-0 max-w-xl text-[clamp(15px,1.4vw,17.5px)] leading-relaxed text-slate-100/90">
              Announcements on next-generation DRAM manufacturing platforms, flagship product launches, global industry showcases, and corporate updates.
            </p>
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      <div className="sticky top-[var(--header-h)] z-30 border-b border-[var(--border)] bg-white/95 py-3.5 backdrop-blur-md">
        <div className="site-container flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by tag">
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`pill ${selectedTag === tag ? 'active' : ''}`}
                onClick={() => setSelectedTag(tag)}
              >
                {tag === 'All' ? 'All Updates' : `#${tag}`}
              </button>
            ))}
          </div>

          <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
            <div className="relative min-w-[220px] flex-1 sm:flex-none">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <label htmlFor="news-search" className="sr-only">Search press releases</label>
              <input
                id="news-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search press releases..."
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-[var(--surface)] pl-9 pr-3 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--blue-600)] focus:bg-white focus:ring-2 focus:ring-[#005CB9]/15"
              />
            </div>
            <label htmlFor="news-sort" className="sr-only">Sort articles</label>
            <select
              id="news-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as 'newest' | 'oldest')}
              className="min-h-[42px] rounded-lg border border-slate-300 bg-[var(--surface)] px-3 text-sm font-medium text-[var(--ink)] outline-none focus:border-[var(--blue-600)]"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Featured Story & Article Grid */}
      <section className="py-14">
        <div className="site-container">
          {featured && (
            <>
              <div className="section-kicker mb-3">Featured Announcement</div>
              <article className="mb-12 grid overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-sm transition hover:shadow-md lg:grid-cols-[1.15fr_1fr]">
                <div className="relative min-h-[260px] bg-[var(--navy-950)]">
                  <Image
                    src={featured.image}
                    alt={featured.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    className="object-cover"
                    priority
                  />
                </div>
                <div className="flex flex-col justify-center p-7 sm:p-10">
                  <div className="mb-3 flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[var(--muted)]">
                    {(featured.tags || []).slice(0, 3).map((t) => (
                      <span key={t} className="badge badge-category">#{t}</span>
                    ))}
                    <span>{featured.dateDisplay}</span>
                    <span>·</span>
                    <span>{featured.readTime}</span>
                  </div>
                  <h2 className="m-0 mb-3 text-[clamp(22px,2.4vw,28px)] leading-snug font-extrabold tracking-tight text-[var(--navy-950)]">
                    {featured.title}
                  </h2>
                  <p className="m-0 mb-6 text-[15px] leading-relaxed text-[var(--body)]">
                    {featured.excerpt}
                  </p>
                  <div>
                    <Link href={`/newsroom/${featured.slug}`} className="btn btn-primary">
                      Read Full Release
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </article>
            </>
          )}

          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="section-kicker">Articles</div>
              <h2 className="section-title">Latest Blog Articles</h2>
            </div>
            <p className="text-sm font-medium text-[var(--muted)]">
              Showing {filtered.length} of {articles.length} articles
            </p>
          </div>

          {filtered.length === 0 ? (
            articles.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                <h3 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">No articles published yet</h3>
                <p className="m-0 text-sm text-[var(--muted)]">New blog posts will appear here as soon as they are published.</p>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                <h3 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">No articles match your filter</h3>
                <p className="m-0 mb-5 text-sm text-[var(--muted)]">Try a different keyword or reset back to all updates.</p>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setSelectedTag('All');
                    setQuery('');
                  }}
                >
                  Show All Updates
                </button>
              </div>
            )
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((article) => (
                <article
                  key={article.slug}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#005CB9]/35 hover:shadow-md"
                >
                  <div className="relative aspect-[16/10] overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]">
                    <Image
                      src={article.image}
                      alt={article.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--muted)]">
                      {(article.tags || []).slice(0, 2).map((t) => (
                        <span key={t} className="badge badge-info">#{t}</span>
                      ))}
                      <span>{article.dateDisplay}</span>
                    </div>
                    <h3 className="m-0 mb-2.5 text-[17px] leading-snug font-bold text-[var(--navy-950)]">
                      {article.title}
                    </h3>
                    <p className="m-0 mb-5 text-[13.5px] leading-relaxed text-[var(--muted)]">
                      {article.excerpt}
                    </p>
                    <div className="mt-auto flex items-center justify-between border-t border-[var(--border)] pt-3.5">
                      <span className="text-xs font-medium text-slate-400">{article.readTime}</span>
                      <Link
                        href={`/newsroom/${article.slug}`}
                        className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[var(--blue-600)] transition hover:text-[var(--navy-900)]"
                      >
                        Read More
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Media Contact CTA Band */}
          <div className="mt-14 flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-[linear-gradient(125deg,#0B1A47_0%,#142E7A_58%,#005CB9_100%)] p-8 text-white shadow-md sm:p-11">
            <div>
              <h2 className="m-0 mb-2 text-[clamp(22px,2.5vw,28px)] font-extrabold tracking-tight">
                Media &amp; Press Inquiries
              </h2>
              <p className="m-0 max-w-xl text-sm leading-relaxed text-slate-100/90 sm:text-[15px]">
                For executive interviews, press visuals, or briefing requests, reach out to our communications desk at{' '}
                <strong className="text-white">{SITE.pressEmail}</strong>.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={copyEmail} className="btn btn-ghost-light">
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied!' : 'Copy Press Email'}
              </button>
              <Link href="/" className="btn bg-white text-[var(--navy-950)] hover:bg-slate-100">
                Explore Products
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

