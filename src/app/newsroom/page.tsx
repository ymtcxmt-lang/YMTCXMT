import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { NewsroomClient } from '@/components/NewsroomClient';
import { INITIAL_ARTICLES, type NewsArticle } from '@/lib/content';
import { createClient } from '@/lib/supabase/server';

import { buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { SITE } from '@/lib/site';

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: 'Newsroom',
  description:
    'Latest press releases, DRAM product milestones, semiconductor exhibitions, and corporate updates.',
  path: '/newsroom',
});

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export default async function NewsroomPage() {
  let dbArticles: NewsArticle[] = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('newsroom_posts')
      .select('slug, title, category, excerpt, content_html, cover_url, read_time, featured, published_at, created_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false });

    if (data && data.length > 0) {
      dbArticles = data.map((p) => {
        const dt = p.published_at || p.created_at;
        return {
          slug: p.slug,
          title: p.title,
          category: (['Press Release', 'Product Milestone', 'Events', 'Corporate'].includes(p.category)
            ? p.category
            : 'Press Release') as NewsArticle['category'],
          date: dt.slice(0, 10),
          dateDisplay: new Date(dt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
          readTime: p.read_time || '3 min read',
          featured: Boolean(p.featured),
          image: p.cover_url || '/assets/news-hero.jpg',
          excerpt: p.excerpt,
          content: [stripHtml(p.content_html)],
        };
      });
    }
  } catch {
    // Graceful fallback to static initial articles if DB is unavailable
  }

  // Merge DB-published posts first without dropping existing preserved articles
  const dbSlugs = new Set(dbArticles.map((a) => a.slug));
  const combined = [...dbArticles, ...INITIAL_ARTICLES.filter((a) => !dbSlugs.has(a.slug))];

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
            { '@type': 'ListItem', position: 2, name: 'Newsroom', item: `${SITE.url.replace(/\/$/, '')}/newsroom` },
          ],
        }}
      />
      <SiteHeader />
      <NewsroomClient articles={combined} />
      <SiteFooter />
    </>
  );
}
