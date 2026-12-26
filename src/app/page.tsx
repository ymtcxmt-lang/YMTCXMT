import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ProductsHome } from '@/components/ProductsHome';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildMetadata } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata: Metadata = buildMetadata({
  title: `${SITE.name} | Products — LPDDR6, LPDDR5, NVMe SSD, RAM, CPU & GPU`,
  description:
    'Technical working principles and manufacturing processes for LPDDR6, LPDDR5, NVMe SSD, RAM/DRAM, CPU, and GPU architectures.',
  path: '/',
});

export default function HomePage() {
  const base = SITE.url.replace(/\/$/, '');
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Organization',
              name: SITE.name,
              url: base,
              logo: `${base}/assets/logo-dark.png`,
            },
            {
              '@type': 'WebSite',
              name: SITE.name,
              url: base,
            },
          ],
        }}
      />
      <SiteHeader transparent />
      <Suspense fallback={<main className="flex-1 bg-white min-h-[60vh]" />}>
        <ProductsHome />
      </Suspense>
      <SiteFooter />
    </>
  );
}
