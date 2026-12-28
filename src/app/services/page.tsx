import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, CheckCircle2, Coins, MessageSquareText, ShieldCheck } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { PLACEHOLDER_SERVICES, PLACEHOLDER_TOKEN_PACKS } from '@/lib/content';
import { createClient } from '@/lib/supabase/server';
import {
  computeSharesPerDollar,
  DEFAULT_SHARES_PER_DOLLAR,
  formatUsdPrice,
} from '@/lib/share-rate';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface DisplayPack {
  id: string;
  name: string;
  tokens: number;
  priceUsd: string;
  priceUsdNumber: number;
  note: string;
}

export const metadata: Metadata = {
  title: 'Online Technical Services',
  description:
    'Share-based online troubleshooting for software, storage, DRAM memory, CPU, and GPU issues. Pay only after reviewing a clear quote.',
};

const STEPS = [
  {
    num: '01',
    title: 'Submit Problem',
    text: 'Describe your issue with optional logs or screenshots. No shares charged to review.',
  },
  {
    num: '02',
    title: 'Hardware Check',
    text: 'If it is a physical fault, we share a nearby repair center at zero share cost.',
  },
  {
    num: '03',
    title: 'Accept Share Quote',
    text: 'For online fixes, you see the exact share quote first. Shares are held only when you accept.',
  },
  {
    num: '04',
    title: 'Resolved or Refunded',
    text: 'Shares deduct on completion. If cancelled or found to be hardware, held shares return.',
  },
];

export default async function ServicesPage() {
  let packs: DisplayPack[] = PLACEHOLDER_TOKEN_PACKS.map((p) => ({
    id: p.id,
    name: p.name,
    tokens: p.tokens,
    priceUsd: p.priceUsd,
    priceUsdNumber: Number(p.priceUsd.replace(/[^0-9.]/g, '')) || 1,
    note: p.note,
  }));

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('token_packs')
      .select('id, name, tokens, price_usd, description, is_active')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (data && data.length > 0) {
      packs = data.map((p) => ({
        id: p.id,
        name: p.name,
        tokens: Number(p.tokens),
        priceUsd: formatUsdPrice(p.price_usd),
        priceUsdNumber: Number(p.price_usd),
        note: p.description || 'Share credit pack for online support.',
      }));
    }
  } catch {
    // Graceful fallback to placeholder packs if DB is temporarily unavailable
  }

  const sharesPerDollar =
    packs.length > 0
      ? computeSharesPerDollar(
          packs.map((p) => ({ tokens: p.tokens, price_usd: p.priceUsdNumber, is_active: true }))
        )
      : DEFAULT_SHARES_PER_DOLLAR;
  const dynamicRateNote = `Quoted per request by admin (starting packs: $1 = ${sharesPerDollar.toLocaleString('en-US')} shares)`;

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)]">
        {/* Clean Light Header Band */}
        <section className="border-b border-[var(--border)] bg-white py-14">
          <div className="site-container">
            <div className="max-w-3xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#DCEBFA] bg-[var(--blue-50)] px-3 py-1 text-xs font-bold tracking-wider text-[var(--blue-600)] uppercase">
                Share-Based Online Support
              </div>
              <h1 className="m-0 mb-4 text-[clamp(28px,3.8vw,42px)] leading-tight font-extrabold tracking-tight text-[var(--navy-950)]">
                Technical Services &amp; Problem Solving
              </h1>
              <p className="m-0 mb-6 text-base leading-relaxed text-[var(--muted)]">
                Browse freely without login. When you need hands-on online assistance, create an account, top up shares, and pay only for approved quotes.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/dashboard/requests" className="btn btn-primary">
                  <MessageSquareText size={16} />
                  Submit Request &amp; Chat
                </Link>
                <a href="#token-packs" className="btn btn-outline">
                  <Coins size={16} />
                  View Share Packs
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-14">
          <div className="site-container">
            <div className="mb-8">
              <div className="section-kicker">Transparent Workflow</div>
              <h2 className="section-title">How Share-Based Support Works</h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step) => (
                <div
                  key={step.num}
                  className="rounded-xl border border-[var(--border)] bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-sm"
                >
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--navy-900)] font-mono text-xs font-bold text-white">
                    {step.num}
                  </div>
                  <h3 className="m-0 mb-1.5 text-base font-bold text-[var(--navy-950)]">{step.title}</h3>
                  <p className="m-0 text-sm leading-relaxed text-[var(--muted)]">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Services List */}
        <section className="border-t border-[var(--border)] bg-white py-14">
          <div className="site-container">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="section-kicker">Service Catalog</div>
                <h2 className="section-title">Available Support Categories</h2>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {PLACEHOLDER_SERVICES.map((service) => (
                <article
                  key={service.slug}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] transition hover:-translate-y-1 hover:border-[#005CB9]/35 hover:bg-white hover:shadow-md"
                >
                  <div className="relative aspect-[16/9] overflow-hidden border-b border-[var(--border)] bg-[var(--navy-950)]">
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <span className="badge badge-info mb-3 w-fit">{service.category}</span>
                    <h3 className="m-0 mb-2 text-xl font-bold text-[var(--navy-950)]">{service.title}</h3>
                    <p className="m-0 mb-4 text-sm leading-relaxed text-[var(--muted)]">{service.summary}</p>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                      <span className="text-xs font-medium text-[var(--muted)]">{dynamicRateNote}</span>
                      <Link
                        href={`/services/${service.slug}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[var(--blue-600)] hover:text-[var(--navy-900)]"
                      >
                        View Details
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Starting Share Packs */}
        <section id="token-packs" className="py-14">
          <div className="site-container">
            <div className="mb-8 max-w-2xl">
              <div className="section-kicker">Wallet Credits</div>
              <h2 className="section-title">Starting Share Packs</h2>
              <p className="section-desc">
                Shares are whole numbers, non-transferable, and non-withdrawable. Buy preset packs or custom share quantities using USDT (BEP20).
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {packs.map((pack) => (
                <div
                  key={pack.id}
                  className="flex flex-col rounded-2xl border border-[var(--border)] bg-white p-7 shadow-xs transition hover:border-[#005CB9]/40 hover:shadow-md"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h3 className="m-0 text-xl font-extrabold text-[var(--navy-950)]">{pack.name}</h3>
                    <span className="badge badge-info font-mono">
                      {pack.tokens.toLocaleString('en-US')} Shares
                    </span>
                  </div>
                  <div className="mb-4 flex flex-wrap items-baseline gap-4">
                    <span className="text-3xl font-extrabold text-[var(--navy-950)]">{pack.priceUsd}</span>
                    <span className="rounded-md bg-[var(--surface-alt)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--muted)]">
                      Crypto: USDT (BEP20)
                    </span>
                  </div>
                  <p className="m-0 mb-5 text-sm text-[var(--muted)]">{pack.note}</p>
                  <ul className="m-0 mb-6 flex list-none flex-col gap-2 p-0 text-sm text-[var(--body)]">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={16} className="shrink-0 text-[var(--blue-600)]" />
                      Manual payment proof upload &amp; admin verification
                    </li>
                    <li className="flex items-center gap-2">
                      <ShieldCheck size={16} className="shrink-0 text-[var(--blue-600)]" />
                      Full immutable share history inside your dashboard
                    </li>
                  </ul>
                  <Link href="/dashboard/buy-tokens" className="btn btn-primary mt-auto w-full sm:w-fit">
                    Buy Shares &amp; Recharge
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

