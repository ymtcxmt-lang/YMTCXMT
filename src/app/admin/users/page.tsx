import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { AdminNav } from '@/components/ui/AdminNav';
import { AdminUsersClient, type AdminUserRow } from '@/components/admin/AdminUsersClient';
import { requireAdmin } from '@/lib/supabase/auth-guard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Users & Shares',
  robots: { index: false, follow: false },
};

export default async function AdminUsersPage() {
  const { supabase } = await requireAdmin();

  const { data } = await supabase
    .from('profiles')
    .select('id, full_name, email, country, country_code, mobile, role, token_balance, held_tokens, created_at')
    .order('created_at', { ascending: false })
    .limit(200);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-10">
        <div className="site-container">
          <div className="mb-6">
            <div className="section-kicker">Admin Panel</div>
            <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[var(--navy-950)]">
              Users &amp; Wallet Shares
            </h1>
            <p className="m-0 mt-1 text-sm text-[var(--muted)]">
              Search users, review contact details and balances, and manually add or deduct shares with a logged reason.
            </p>
          </div>
          <AdminNav />
          <AdminUsersClient users={(data as AdminUserRow[]) || []} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

