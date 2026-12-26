import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Refund Policy',
  description: `Token hold, cancellation, hardware-fault refund, and credit policy for ${SITE.name}.`,
};

export default function RefundPolicyPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-14">
        <div className="site-container max-w-4xl">
          <div className="rounded-2xl border border-[var(--border)] bg-white p-8 shadow-xs sm:p-12">
            <div className="section-kicker">Legal Placeholder</div>
            <h1 className="m-0 mb-2 text-[clamp(26px,3.2vw,36px)] font-extrabold text-[var(--navy-950)]">
              Refund &amp; Token Policy
            </h1>
            <p className="m-0 mb-8 text-sm text-[var(--muted)]">Last updated: [EFFECTIVE_DATE]</p>

            <div className="space-y-6 text-[15px] leading-relaxed text-[var(--body)]">
              <section>
                <h2 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">1. Hardware Fault Referrals</h2>
                <p className="m-0">If a submitted request turns out to be a physical hardware failure, no tokens are charged and any held tokens are automatically returned to your wallet balance.</p>
              </section>
              <section>
                <h2 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">2. Cancelled Requests</h2>
                <p className="m-0">Tokens held after accepting a quote are released back into your wallet if the request is cancelled prior to completion.</p>
              </section>
              <section>
                <h2 className="m-0 mb-2 text-lg font-bold text-[var(--navy-950)]">3. Non-Withdrawable Credits</h2>
                <p className="m-0">Approved wallet tokens cannot be withdrawn or transferred. For exceptional billing disputes, contact <strong>{SITE.supportEmail}</strong>.</p>
              </section>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

