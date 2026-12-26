import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { AdminNav } from '@/components/ui/AdminNav';
import {
  AdminContentClient,
  type CmsPack,
  type CmsPaymentSetting,
  type CmsPost,
} from '@/components/admin/AdminContentClient';
import { requireAdmin } from '@/lib/supabase/auth-guard';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Admin Content & CMS', robots: { index: false, follow: false } };

export default async function AdminContentPage() {
  const { supabase } = await requireAdmin();

  const [{ data: posts }, { data: packs }, { data: settings }] = await Promise.all([
    supabase
      .from('newsroom_posts')
      .select('id, slug, title, category, excerpt, content_html, cover_url, read_time, featured, status, seo_title, seo_description, published_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('token_packs')
      .select('id, name, tokens, price_usd, price_inr, price_inr_label, description, is_active')
      .order('sort_order', { ascending: true }),
    supabase
      .from('payment_settings')
      .select('region, upi_id, bank_account_name, bank_account_number, bank_ifsc_swift, paypal_email, instructions')
      .order('region', { ascending: true }),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-10">
        <div className="site-container">
          <div className="mb-6">
            <div className="section-kicker">Admin Panel</div>
            <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[var(--navy-950)]">
              Content &amp; Newsroom CMS
            </h1>
            <p className="m-0 mt-1 text-sm text-[var(--muted)]">
              Publish short blogs to <code>/newsroom</code>, edit token pack pricing, and update UPI/Bank/PayPal details.
            </p>
          </div>
          <AdminNav />
          <AdminContentClient
            posts={(posts as CmsPost[]) || []}
            packs={(packs as CmsPack[]) || []}
            settings={(settings as CmsPaymentSetting[]) || []}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

