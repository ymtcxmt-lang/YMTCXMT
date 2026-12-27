import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { AdminNav } from '@/components/ui/AdminNav';
import {
  AdminContentClient,
  type CmsPack,
  type CmsPaymentSetting,
} from '@/components/admin/AdminContentClient';
import { requireAdmin } from '@/lib/supabase/auth-guard';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Admin Packs & Wallet', robots: { index: false, follow: false } };

export default async function AdminContentPage() {
  const { supabase } = await requireAdmin();

  const [{ count: postCount }, { data: packs }, { data: settings }] = await Promise.all([
    supabase.from('newsroom_posts').select('id', { count: 'exact', head: true }),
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
              Share Packs &amp; Crypto Wallet
            </h1>
            <p className="m-0 mt-1 text-sm text-[var(--muted)]">
              Edit share pack pricing and your USDT crypto wallet details. Manage blog articles in the <strong>Blog &amp; Articles</strong> tab.
            </p>
          </div>
          <AdminNav />
          <AdminContentClient
            postCount={postCount ?? 0}
            packs={(packs as CmsPack[]) || []}
            settings={(settings as CmsPaymentSetting[]) || []}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
