import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `How ${SITE.name} collects, protects, and stores user account data and private payment proof uploads.`,
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-14">
        <div className="site-container max-w-4xl">
          <div className="rounded-2xl border border-[var(--border)] bg-white p-8 shadow-xs sm:p-12">
            <div className="section-kicker">Legal Placeholder</div>
            <h1 className="m-0 mb-2 text-[clamp(26px,3.2vw,36px)] font-extrabold text-[var(--navy-950)]">
              Privacy Policy
            </h1>
            <p className="m-0 mb-8 text-sm text-[var(--muted)]">Last updated: [EFFECTIVE_DATE]</p>

            <div className="space-y-6 text-[15px] leading-relaxed text-[var(--body)]">
              <section>
                <h2 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">1. Information Collected</h2>
                <p className="m-0">Account signup collects name, email, country, country code, and mobile number. Service requests may include optional attachments and city/PIN for repair referrals.</p>
              </section>
              <section>
                <h2 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">2. Private File Storage</h2>
                <p className="m-0">Payment screenshots and service attachments are stored in private encrypted storage buckets and accessed only via short-lived signed URLs by the uploader and authorized admins.</p>
              </section>
              <section>
                <h2 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">3. Contact for Data Requests</h2>
                <p className="m-0">Reach out to <strong>{SITE.supportEmail}</strong> for account export or deletion requests.</p>
              </section>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

