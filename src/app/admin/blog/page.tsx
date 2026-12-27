import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { AdminNav } from '@/components/ui/AdminNav';
import { BlogEditorClient, type BlogPostRow } from '@/components/admin/BlogEditorClient';
import { requireAdmin } from '@/lib/supabase/auth-guard';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Admin Blog & Articles',
  robots: { index: false, follow: false },
};

export default async function AdminBlogPage() {
  const { supabase } = await requireAdmin();

  const { data: posts } = await supabase
    .from('newsroom_posts')
    .select(
      'id, slug, title, category, excerpt, content_html, cover_url, read_time, status, published_at, created_at, updated_at'
    )
    .order('created_at', { ascending: false });

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-10">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <div className="section-kicker">Admin Panel</div>
            <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[var(--navy-950)]">
              Blog &amp; Newsroom Articles
            </h1>
            <p className="m-0 mt-1 text-sm text-[var(--muted)]">
              Create, edit, publish, or delete articles with rich formatting, inline images, YouTube embeds, and automatic Google SEO.
            </p>
          </div>
          <AdminNav />
          <BlogEditorClient posts={(posts as BlogPostRow[]) || []} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

