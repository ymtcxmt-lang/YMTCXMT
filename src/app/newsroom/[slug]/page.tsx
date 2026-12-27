import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { INITIAL_ARTICLES } from '@/lib/content';
import { createClient } from '@/lib/supabase/server';
import { countWords, parseTags, sanitizeRichHtml } from '@/lib/sanitize';
import { buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { SITE } from '@/lib/site';

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getPostBySlug(slug: string) {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('newsroom_posts')
      .select('slug, title, category, excerpt, content_html, cover_url, read_time, seo_title, seo_description, published_at, updated_at, created_at')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();

    if (data) {
      const dt = data.published_at || data.created_at;
      const tags = parseTags(data.category);
      const html = sanitizeRichHtml(data.content_html);
      return {
        isHtml: true,
        slug: data.slug,
        title: data.title,
        tags,
        excerpt: data.excerpt,
        html,
        wordCount: countWords(data.content_html),
        paragraphs: [] as string[],
        image: data.cover_url || '/assets/news-hero.jpg',
        readTime: data.read_time || '3 min read',
        dateDisplay: new Date(dt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
        seoTitle: data.seo_title || data.title,
        seoDescription: data.seo_description || data.excerpt,
        publishedTime: dt,
        modifiedTime: data.updated_at || dt,
      };
    }
  } catch {
    // Fallback to initial static posts below
  }

  const staticPost = INITIAL_ARTICLES.find((a) => a.slug === slug);
  if (!staticPost) return null;
  return {
    isHtml: false,
    slug: staticPost.slug,
    title: staticPost.title,
    tags: staticPost.tags || (staticPost.category ? [staticPost.category] : []),
    excerpt: staticPost.excerpt,
    html: '',
    wordCount: countWords(staticPost.content.join(' ')),
    paragraphs: staticPost.content,
    image: staticPost.image,
    readTime: staticPost.readTime,
    dateDisplay: staticPost.dateDisplay,
    seoTitle: staticPost.title,
    seoDescription: staticPost.excerpt,
    publishedTime: `${staticPost.date}T00:00:00.000Z`,
    modifiedTime: `${staticPost.date}T00:00:00.000Z`,
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPostBySlug(slug);
  if (!article) return { title: 'Article Not Found' };
  return buildMetadata({
    title: article.seoTitle,
    description: article.seoDescription,
    path: `/newsroom/${article.slug}`,
    image: article.image,
    type: 'article',
    publishedTime: article.publishedTime,
    modifiedTime: article.modifiedTime,
    keywords: article.tags,
  });
}

export default async function NewsroomArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getPostBySlug(slug);
  if (!article) notFound();

  const base = SITE.url.replace(/\/$/, '');
  const absImg = article.image.startsWith('http') ? article.image : `${base}${article.image}`;
  const articleUrl = `${base}/newsroom/${article.slug}`;

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: article.title,
          description: article.seoDescription,
          image: [absImg],
          keywords: article.tags.join(', '),
          wordCount: article.wordCount,
          datePublished: article.publishedTime,
          dateModified: article.modifiedTime,
          inLanguage: 'en',
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': articleUrl,
          },
          author: {
            '@type': 'Organization',
            name: SITE.name,
            url: base,
          },
          publisher: {
            '@type': 'Organization',
            name: SITE.name,
            logo: {
              '@type': 'ImageObject',
              url: `${base}/assets/logo-dark.png`,
            },
          },
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: base },
            { '@type': 'ListItem', position: 2, name: 'Newsroom', item: `${base}/newsroom` },
            { '@type': 'ListItem', position: 3, name: article.title, item: articleUrl },
          ],
        }}
      />
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-12">
        <article className="site-container max-w-4xl">
          <Link
            href="/newsroom"
            className="mb-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[var(--blue-600)] transition hover:text-[var(--navy-900)]"
          >
            <ArrowLeft size={16} />
            Back to Newsroom
          </Link>

          <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-sm">
            <div className="relative aspect-[16/9] bg-[var(--navy-950)]">
              <Image
                src={article.image}
                alt={article.title}
                fill
                sizes="(max-width: 1024px) 100vw, 900px"
                className="object-cover"
                priority
              />
            </div>

            <div className="p-7 sm:p-11">
              <div className="mb-4 flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[var(--muted)]">
                <time dateTime={article.publishedTime}>{article.dateDisplay}</time>
                <span>·</span>
                <span>{article.readTime}</span>
              </div>

              <h1 className="m-0 mb-4 text-[clamp(24px,3.2vw,36px)] leading-tight font-extrabold tracking-tight text-[var(--navy-950)]">
                {article.title}
              </h1>

              {article.excerpt && (
                <p className="m-0 mb-7 border-l-4 border-[var(--blue-600)] bg-[var(--blue-50)] px-4 py-3 text-[15px] leading-relaxed text-[var(--navy-900)]">
                  {article.excerpt}
                </p>
              )}

              {article.isHtml ? (
                <div
                  className="prose max-w-none space-y-4 text-[15.5px] leading-relaxed text-[var(--body)]"
                  dangerouslySetInnerHTML={{ __html: article.html }}
                />
              ) : (
                <div className="space-y-4 text-[15.5px] leading-relaxed text-[var(--body)]">
                  {article.paragraphs.map((para, idx) => (
                    <p key={idx} className="m-0">
                      {para}
                    </p>
                  ))}
                </div>
              )}

              {article.tags.length > 0 && (
                <div className="mt-8 flex flex-wrap items-center gap-2" aria-label="Article tags">
                  {article.tags.map((tag) => (
                    <span key={tag} className="badge badge-info text-xs">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-sm text-[var(--muted)]">
                <span>
                  Contact: <strong className="text-[var(--navy-950)]">{SITE.pressEmail}</strong>
                </span>
                <Link href="/newsroom" className="btn btn-outline btn-sm">
                  More Newsroom Updates
                </Link>
              </div>
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
