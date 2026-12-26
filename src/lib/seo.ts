import type { Metadata } from 'next';
import { SITE } from '@/lib/site';

interface SeoOptions {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  noindex?: boolean;
}

export function buildMetadata({
  title,
  description,
  path,
  image = '/og-default.jpg',
  type = 'website',
  publishedTime,
  modifiedTime,
  noindex = false,
}: SeoOptions): Metadata {
  const canonicalUrl = `${SITE.url.replace(/\/$/, '')}${path.startsWith('/') ? path : `/${path}`}`;
  const absoluteImage = image.startsWith('http')
    ? image
    : `${SITE.url.replace(/\/$/, '')}${image.startsWith('/') ? image : `/${image}`}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE.name,
      locale: 'en_US',
      type,
      images: [
        {
          url: absoluteImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [absoluteImage],
    },
  };
}

