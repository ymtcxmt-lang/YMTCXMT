import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: `Terms governing public access, user accounts, token credits, and online support services at ${SITE.name}.`,
};

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-14">
        <div className="site-container max-w-4xl">
          <div className="rounded-2xl border border-[var(--border)] bg-white p-8 shadow-xs sm:p-12">
            <div className="section-kicker">Legal Placeholder</div>
            <h1 className="m-0 mb-2 text-[clamp(26px,3.2vw,36px)] font-extrabold text-[var(--navy-950)]">
              Terms of Service
            </h1>
            <p className="m-0 mb-8 text-sm text-[var(--muted)]">Last updated: [EFFECTIVE_DATE]</p>

            <div className="space-y-6 text-[15px] leading-relaxed text-[var(--body)]">
              <section>
                <h2 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">1. Public Access &amp; Accounts</h2>
                <p className="m-0">Public informational pages on {SITE.name} are accessible without login. Purchasing token packs or submitting service requests requires a verified account.</p>
              </section>
              <section>
                <h2 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">2. Token Rules</h2>
                <p className="m-0">Tokens are whole-number service credits with no cash value outside this platform. Tokens cannot be withdrawn, sold, or transferred between user accounts.</p>
              </section>
              <section>
                <h2 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">3. Payment Verification</h2>
                <p className="m-0">Manual payment proofs are reviewed individually. Duplicate or unverifiable transaction IDs will be rejected with a stated reason.</p>
              </section>
              <section>
                <h2 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">4. Governing Law</h2>
                <p className="m-0">[INSERT_GOVERNING_LAW_AND_JURISDICTION_HERE]</p>
              </section>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

