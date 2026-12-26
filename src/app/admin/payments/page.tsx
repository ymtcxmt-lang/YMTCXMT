import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { AdminNav } from '@/components/ui/AdminNav';
import { AdminPaymentsClient, type AdminPaymentRow } from '@/components/admin/AdminPaymentsClient';
import { requireAdmin } from '@/lib/supabase/auth-guard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Payments',
  robots: { index: false, follow: false },
};

export default async function AdminPaymentsPage() {
  const { supabase } = await requireAdmin();

  const { data } = await supabase
    .from('payment_requests')
    .select(`
      id, user_id, currency, amount_paid, tx_id_raw, screenshot_path,
      status, approved_tokens, reject_reason, created_at,
      profiles:user_id (full_name, email, country, country_code, mobile),
      token_packs:pack_id (name, tokens)
    `)
    .order('created_at', { ascending: false })
    .limit(100);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-10">
        <div className="site-container">
          <div className="mb-6">
            <div className="section-kicker">Admin Panel</div>
            <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[var(--navy-950)]">
              Payment Proof Verification
            </h1>
            <p className="m-0 mt-1 text-sm text-[var(--muted)]">
              Approve each verified screenshot once and credit the exact whole-number share amount.
            </p>
          </div>
          <AdminNav />
          <AdminPaymentsClient initialRows={(data as unknown as AdminPaymentRow[]) || []} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

