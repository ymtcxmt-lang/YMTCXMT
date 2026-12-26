import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About',
  description: `Learn about ${SITE.name}, our semiconductor architecture reference hub, and transparent token-based technical support.`,
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-14">
        <div className="site-container max-w-4xl">
          <div className="rounded-2xl border border-[var(--border)] bg-white p-8 shadow-xs sm:p-12">
            <div className="section-kicker">About {SITE.name}</div>
            <h1 className="m-0 mb-5 text-[clamp(28px,3.6vw,40px)] font-extrabold tracking-tight text-[var(--navy-950)]">
              Hardware Knowledge Meets Transparent Online Support
            </h1>
            <div className="space-y-4 text-[15.5px] leading-relaxed text-[var(--body)]">
              <p className="m-0">
                {SITE.name} brings together detailed semiconductor reference documentation—covering LPDDR6, LPDDR5, NVMe SSDs, RAM/DRAM, CPUs, and GPUs—alongside practical, pay-per-solution online technical assistance.
              </p>
              <p className="m-0">
                Visitors can browse all educational guides and newsroom posts freely without creating an account. When direct problem-solving is needed, registered users purchase whole-number token credits and only spend tokens after approving a clear quote.
              </p>
              <p className="m-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--muted)]">
                Editable company details placeholder: Add your founder story, operating hours, registration number, and regional coverage here. Address: <strong>{SITE.address}</strong>.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/" className="btn btn-primary">Explore Products</Link>
              <Link href="/services" className="btn btn-outline">View Services</Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

