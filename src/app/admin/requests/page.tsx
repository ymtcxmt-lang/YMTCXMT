import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { AdminNav } from '@/components/ui/AdminNav';
import { AdminRequestsClient, type AdminRequestRow } from '@/components/admin/AdminRequestsClient';
import { requireAdmin } from '@/lib/supabase/auth-guard';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Admin Service Requests', robots: { index: false, follow: false } };

export default async function AdminRequestsPage() {
  const { supabase } = await requireAdmin();

  const [{ data: requests }, { data: centers }] = await Promise.all([
    supabase
      .from('service_requests')
      .select(`
        id, title, product_topic, description, status, country, city, pin_code,
        quoted_tokens, held_tokens, resolution_note, attachment_path, created_at,
        profiles:user_id (full_name, email, token_balance)
      `)
      .order('created_at', { ascending: false })
      .limit(100),
    supabase.from('repair_centers').select('id, name, city, country').eq('is_active', true).order('name'),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-10">
        <div className="site-container">
          <div className="mb-6">
            <div className="section-kicker">Admin Panel</div>
            <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[var(--navy-950)]">
              Service Requests &amp; Quotes
            </h1>
            <p className="m-0 mt-1 text-sm text-[var(--muted)]">
              Review problems, refer hardware faults at zero cost, send token quotes, or complete/refund held requests.
            </p>
          </div>
          <AdminNav />
          <AdminRequestsClient
            rows={(requests as unknown as AdminRequestRow[]) || []}
            repairCenters={centers || []}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

