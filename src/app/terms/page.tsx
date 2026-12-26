import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: `Terms governing public access, user accounts, share credits, and online support services at ${SITE.name}.`,
};

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-14">
        <div className="site-container max-w-4xl">
          <div className="rounded-2xl border border-[var(--border)] bg-white p-8 shadow-xs sm:p-12">
            <div className="section-kicker">Legal</div>
            <h1 className="m-0 mb-2 text-[clamp(26px,3.2vw,36px)] font-extrabold text-[var(--navy-950)]">
              Terms of Service
            </h1>
            <p className="m-0 mb-8 text-sm text-[var(--muted)]">Last updated: 26 December 2026</p>

            <div className="space-y-6 text-[15px] leading-relaxed text-[var(--body)]">
              <section>
                <h2 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">1. Public Access &amp; Accounts</h2>
                <p className="m-0">Public informational pages on {SITE.name} are accessible without login. Purchasing share packs or submitting service requests requires a verified account.</p>
              </section>
              <section>
                <h2 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">2. Share Rules</h2>
                <p className="m-0">Shares are whole-number service credits with no cash value outside this platform. Shares cannot be withdrawn, sold, or transferred between user accounts.</p>
              </section>
              <section>
                <h2 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">3. Payment Verification</h2>
                <p className="m-0">Manual payment proofs are reviewed individually. Duplicate or unverifiable transaction IDs will be rejected with a stated reason.</p>
              </section>
              <section>
                <h2 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">4. Supported Countries &amp; Regions</h2>
                <p className="m-0">
                  Services are available to users across India, China, United States, Indonesia, Nigeria, Brazil, Bangladesh, Russia, Ethiopia, Mexico, Japan, Egypt, Philippines, Vietnam, Iran, Turkey, Germany, and other regions. Users are responsible for complying with applicable local laws in their country.
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

