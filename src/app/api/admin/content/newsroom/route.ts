import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { sanitizeRichHtml, slugify } from '@/lib/sanitize';

const postSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().max(120).optional().default(''),
  category: z.enum(['Press Release', 'Product Milestone', 'Events', 'Corporate']).default('Press Release'),
  excerpt: z.string().trim().min(10).max(500),
  content_html: z.string().trim().min(10).max(30000),
  cover_url: z.string().trim().max(500).optional().default('/assets/news-hero.jpg'),
  read_time: z.string().trim().max(40).optional().default('3 min read'),
  featured: z.boolean().optional().default(false),
  status: z.enum(['draft', 'published']).default('draft'),
  seo_title: z.string().trim().max(120).optional().default(''),
  seo_description: z.string().trim().max(260).optional().default(''),
});

async function getAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }) };
  const { data: prof } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (prof?.role !== 'admin') return { error: NextResponse.json({ error: 'Forbidden.' }, { status: 403 }) };
  return { supabase, user };
}

export async function POST(request: Request) {
  const auth = await getAdmin();
  if (auth.error) return auth.error;

  const parsed = postSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid post.' }, { status: 400 });
  }

  const d = parsed.data;
  const finalSlug = slugify(d.slug || d.title);
  if (!finalSlug) return NextResponse.json({ error: 'Could not generate a valid slug.' }, { status: 400 });

  const { data, error } = await auth.supabase
    .from('newsroom_posts')
    .insert({
      title: d.title,
      slug: finalSlug,
      category: d.category,
      excerpt: d.excerpt,
      content_html: sanitizeRichHtml(d.content_html),
      cover_url: d.cover_url || '/assets/news-hero.jpg',
      read_time: d.read_time || '3 min read',
      featured: d.featured,
      status: d.status,
      seo_title: d.seo_title || d.title,
      seo_description: d.seo_description || d.excerpt,
      author_id: auth.user.id,
      published_at: d.status === 'published' ? new Date().toISOString() : null,
    })
    .select('*')
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.code === '23505' ? 'A post with this slug already exists.' : error.message },
      { status: 400 }
    );
  }
  return NextResponse.json({ ok: true, post: data });
}

export async function PATCH(request: Request) {
  const auth = await getAdmin();
  if (auth.error) return auth.error;

  const parsed = postSchema.safeParse(await request.json());
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: 'Valid post ID and fields required.' }, { status: 400 });
  }

  const d = parsed.data;
  const finalSlug = slugify(d.slug || d.title);

  const { data, error } = await auth.supabase
    .from('newsroom_posts')
    .update({
      title: d.title,
      slug: finalSlug,
      category: d.category,
      excerpt: d.excerpt,
      content_html: sanitizeRichHtml(d.content_html),
      cover_url: d.cover_url || '/assets/news-hero.jpg',
      read_time: d.read_time || '3 min read',
      featured: d.featured,
      status: d.status,
      seo_title: d.seo_title || d.title,
      seo_description: d.seo_description || d.excerpt,
      published_at: d.status === 'published' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', d.id)
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, post: data });
}

export async function DELETE(request: Request) {
  const auth = await getAdmin();
  if (auth.error) return auth.error;

  const id = new URL(request.url).searchParams.get('id') || '';
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid post ID.' }, { status: 400 });
  }
  const { error } = await auth.supabase.from('newsroom_posts').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

