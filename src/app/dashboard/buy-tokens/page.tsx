import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { DashboardNav } from '@/components/ui/DashboardNav';
import { BuyTokensClient } from '@/components/dashboard/BuyTokensClient';
import { requireUser } from '@/lib/supabase/auth-guard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Buy Tokens',
  robots: { index: false, follow: false },
};

export default async function BuyTokensPage() {
  const { supabase, profile } = await requireUser();

  const [{ data: packs }, { data: settings }] = await Promise.all([
    supabase
      .from('token_packs')
      .select('id, name, tokens, price_usd, description')
      .eq('is_active', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('payment_settings')
      .select('region, bank_account_name, bank_account_number, bank_ifsc_swift, paypal_email, instructions')
      .eq('region', 'GLOBAL')
      .maybeSingle(),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-10">
        <div className="site-container">
          <div className="mx-auto mb-6 max-w-xl text-center">
            <div className="section-kicker">Wallet Recharge</div>
            <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[var(--navy-950)]">
              Buy Token Credits
            </h1>
            <p className="m-0 mt-1 text-sm text-[var(--muted)]">
              Current balance:{' '}
              <strong className="font-mono text-[var(--navy-950)]">
                {profile?.token_balance ?? 0}
              </strong>{' '}
              tokens
              {profile?.held_tokens ? ` · ${profile.held_tokens} held` : ''}
            </p>
          </div>

          <DashboardNav />
          <BuyTokensClient packs={packs || []} settings={settings} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
