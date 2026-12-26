import { INITIAL_ARTICLES, PLACEHOLDER_SERVICES } from '@/lib/content';
import { createClient } from '@/lib/supabase/server';
import { PRODUCT_TABS, SITE } from '@/lib/site';

export const revalidate = 300;

export async function GET() {
  const base = SITE.url.replace(/\/$/, '');

  const posts = new Map<string, { title: string; excerpt: string }>();
  for (const a of INITIAL_ARTICLES) {
    posts.set(a.slug, { title: a.title, excerpt: a.excerpt });
  }

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('newsroom_posts')
      .select('slug, title, excerpt')
      .eq('status', 'published')
      .order('published_at', { ascending: false });
    if (data) {
      for (const p of data) {
        posts.set(p.slug, { title: p.title, excerpt: p.excerpt });
      }
    }
  } catch {
    // Continue with static public articles
  }

  const lines: string[] = [
    `# ${SITE.name}`,
    '',
    '> Semiconductor & memory architecture reference hub (LPDDR6, LPDDR5, NVMe SSD, RAM/DRAM, CPU, GPU) with transparent share-based online technical support.',
    '',
    '## Products',
    ...PRODUCT_TABS.map(
      (t) => `- [${t.label}](${base}/?tab=${t.id}): Technical architecture, working principle, and manufacturing process.`
    ),
    '',
    '## Services',
    `- [All Online Services](${base}/services): Share-based troubleshooting and advisory overview.`,
    ...PLACEHOLDER_SERVICES.map(
      (s) => `- [${s.title}](${base}/services/${s.slug}): ${s.summary}`
    ),
    '',
    '## Newsroom',
    `- [Newsroom Index](${base}/newsroom): Press releases, milestones, and updates.`,
    ...Array.from(posts.entries()).map(
      ([slug, p]) => `- [${p.title}](${base}/newsroom/${slug}): ${p.excerpt}`
    ),
    '',
    '## Policies',
    `- [About](${base}/about): Overview of ${SITE.name}.`,
    `- [Contact](${base}/contact): General and technical inquiries.`,
    `- [Terms of Service](${base}/terms): Share and account rules.`,
    `- [Privacy Policy](${base}/privacy): Data handling and private storage protections.`,
    `- [Refund Policy](${base}/refund-policy): Share holds, cancellations, and hardware referrals.`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}

