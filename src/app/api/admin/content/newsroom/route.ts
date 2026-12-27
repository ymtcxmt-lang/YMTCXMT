import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import {
  estimateReadTime,
  formatAndSanitizeBody,
  parseTags,
  slugify,
} from '@/lib/sanitize';

const postSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(300, 'Title must be 300 characters or fewer.'),
  excerpt: z.string().trim().min(10, 'Description must be at least 10 characters.').max(500),
  content_html: z.string().trim().min(10, 'Body content must be at least 10 characters.').max(30000),
  cover_url: z.string().trim().max(500).optional().default('/assets/news-hero.jpg'),
  tags: z.string().trim().max(300).optional().default(''),
  status: z.enum(['draft', 'published']).default('published'),
});

async function getAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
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
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid blog fields.' },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const baseSlug = slugify(d.title);
  if (!baseSlug) return NextResponse.json({ error: 'Could not generate a valid URL slug.' }, { status: 400 });

  // Clean comma-separated tags stored inside existing `category` column (zero DB migration needed)
  const cleanTags = parseTags(d.tags).join(', ');
  const sanitizedBody = formatAndSanitizeBody(d.content_html);
  const autoReadTime = estimateReadTime(d.content_html);
  const seoTitle = d.title.slice(0, 180);
  const seoDescription = d.excerpt.slice(0, 260);

  // Ensure slug uniqueness automatically if another post already uses the same title
  let finalSlug = baseSlug;
  const { data: existing } = await auth.supabase
    .from('newsroom_posts')
    .select('id')
    .eq('slug', baseSlug)
    .maybeSingle();
  if (existing) {
    finalSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
  }

  const { data, error } = await auth.supabase
    .from('newsroom_posts')
    .insert({
      title: d.title,
      slug: finalSlug,
      category: cleanTags,
      excerpt: d.excerpt,
      content_html: sanitizedBody,
      cover_url: d.cover_url || '/assets/news-hero.jpg',
      read_time: autoReadTime,
      featured: false,
      status: d.status,
      seo_title: seoTitle,
      seo_description: seoDescription,
      author_id: auth.user.id,
      published_at: d.status === 'published' ? new Date().toISOString() : null,
    })
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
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
  const cleanTags = parseTags(d.tags).join(', ');
  const sanitizedBody = formatAndSanitizeBody(d.content_html);
  const autoReadTime = estimateReadTime(d.content_html);

  // Preserve original published_at on edits so Google keeps the original publish date
  const { data: existing } = await auth.supabase
    .from('newsroom_posts')
    .select('published_at, slug')
    .eq('id', d.id)
    .maybeSingle();

  const publishedAt =
    d.status === 'published'
      ? existing?.published_at || new Date().toISOString()
      : null;

  const { data, error } = await auth.supabase
    .from('newsroom_posts')
    .update({
      title: d.title,
      category: cleanTags,
      excerpt: d.excerpt,
      content_html: sanitizedBody,
      cover_url: d.cover_url || '/assets/news-hero.jpg',
      read_time: autoReadTime,
      status: d.status,
      seo_title: d.title.slice(0, 180),
      seo_description: d.excerpt.slice(0, 260),
      published_at: publishedAt,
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
