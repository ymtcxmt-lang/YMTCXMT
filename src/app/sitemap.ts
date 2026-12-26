import type { MetadataRoute } from 'next';
import { INITIAL_ARTICLES, PLACEHOLDER_SERVICES } from '@/lib/content';
import { createClient } from '@/lib/supabase/server';
import { SITE } from '@/lib/site';

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE.url.replace(/\/$/, '');
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/newsroom',
    '/services',
    '/about',
    '/contact',
    '/terms',
    '/privacy',
    '/refund-policy',
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: path === '' || path === '/newsroom' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : 0.7,
  }));

  const serviceRoutes: MetadataRoute.Sitemap = PLACEHOLDER_SERVICES.map((s) => ({
    url: `${base}/services/${s.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  const articleMap = new Map<string, Date>();
  for (const a of INITIAL_ARTICLES) {
    articleMap.set(a.slug, new Date(a.date));
  }

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('newsroom_posts')
      .select('slug, updated_at, published_at')
      .eq('status', 'published');
    if (data) {
      for (const p of data) {
        articleMap.set(p.slug, new Date(p.updated_at || p.published_at || now));
      }
    }
  } catch {
    // Static fallback only
  }

  const newsRoutes: MetadataRoute.Sitemap = Array.from(articleMap.entries()).map(([slug, date]) => ({
    url: `${base}/newsroom/${slug}`,
    lastModified: date,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...serviceRoutes, ...newsRoutes];
}

