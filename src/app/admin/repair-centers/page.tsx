import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { AdminNav } from '@/components/ui/AdminNav';
import { AdminRepairCentersClient, type RepairCenterRow } from '@/components/admin/AdminRepairCentersClient';
import { requireAdmin } from '@/lib/supabase/auth-guard';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Admin Repair Centers', robots: { index: false, follow: false } };

export default async function AdminRepairCentersPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from('repair_centers')
    .select('id, name, country, city, pin_code, address, phone, specialty, maps_url, is_active')
    .order('created_at', { ascending: false });

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-10">
        <div className="site-container">
          <div className="mb-6">
            <div className="section-kicker">Admin Panel</div>
            <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[var(--navy-950)]">
              Repair Centers Directory
            </h1>
            <p className="m-0 mt-1 text-sm text-[var(--muted)]">
              Add or remove hardware repair centers by country, city, and PIN code.
            </p>
          </div>
          <AdminNav />
          <AdminRepairCentersClient centers={(data as RepairCenterRow[]) || []} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

