import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Info } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { PLACEHOLDER_SERVICES } from '@/lib/content';
import { createClient } from '@/lib/supabase/server';
import { computeSharesPerDollar, DEFAULT_SHARES_PER_DOLLAR } from '@/lib/share-rate';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
}

import { buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { SITE } from '@/lib/site';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = PLACEHOLDER_SERVICES.find((s) => s.slug === slug);
  if (!service) return { title: 'Service Not Found' };
  return buildMetadata({
    title: service.title,
    description: service.summary,
    path: `/services/${service.slug}`,
    image: service.image,
  });
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const service = PLACEHOLDER_SERVICES.find((s) => s.slug === slug);
  if (!service) notFound();

  let sharesPerDollar = DEFAULT_SHARES_PER_DOLLAR;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('token_packs')
      .select('tokens, price_usd, is_active')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    if (data && data.length > 0) {
      sharesPerDollar = computeSharesPerDollar(data);
    }
  } catch {
    // Graceful fallback to default rate
  }
  const dynamicRateNote = `Quoted per request by admin (starting packs: $1 = ${sharesPerDollar.toLocaleString('en-US')} shares)`;

  const base = SITE.url.replace(/\/$/, '');
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.title,
          description: service.summary,
          serviceType: service.category,
          provider: { '@type': 'Organization', name: SITE.name, url: base },
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: base },
            { '@type': 'ListItem', position: 2, name: 'Services', item: `${base}/services` },
            { '@type': 'ListItem', position: 3, name: service.title, item: `${base}/services/${service.slug}` },
          ],
        }}
      />
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-12">
        <div className="site-container max-w-4xl">
          <Link
            href="/services"
            className="mb-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[var(--blue-600)] hover:text-[var(--navy-900)]"
          >
            <ArrowLeft size={16} />
            Back to Services
          </Link>

          <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-sm">
            <div className="relative aspect-[16/9] bg-[var(--navy-950)]">
              <Image
                src={service.image}
                alt={service.title}
                fill
                sizes="(max-width: 1024px) 100vw, 900px"
                className="object-cover"
                priority
              />
            </div>

            <div className="p-7 sm:p-10">
              <span className="badge badge-info mb-3">{service.category}</span>
              <h1 className="m-0 mb-4 text-[clamp(24px,3.2vw,36px)] leading-tight font-extrabold tracking-tight text-[var(--navy-950)]">
                {service.title}
              </h1>

              <div className="mb-6 space-y-4 text-[15.5px] leading-relaxed text-[var(--body)]">
                {service.description.map((p, i) => (
                  <p key={i} className="m-0">{p}</p>
                ))}
              </div>

              <h2 className="m-0 mb-3 text-lg font-bold text-[var(--navy-950)]">What Is Included</h2>
              <ul className="m-0 mb-7 flex list-none flex-col gap-2.5 p-0">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--body)]">
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[var(--blue-600)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mb-7 flex items-start gap-3 rounded-xl border border-[#DCEBFA] bg-[var(--blue-50)] p-4 text-sm text-[var(--navy-900)]">
                <Info size={18} className="mt-0.5 shrink-0 text-[var(--blue-600)]" />
                <div>
                  <strong>Pricing &amp; Flow:</strong> {dynamicRateNote}. Sign in to manage your wallet balance and live support chat.
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link href="/dashboard/requests" className="btn btn-primary">
                  Request This Service
                </Link>
                <Link href="/services" className="btn btn-outline">
                  All Services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

