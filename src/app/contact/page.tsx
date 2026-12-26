import type { Metadata } from 'next';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ContactFormClient } from '@/components/ContactFormClient';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contact',
  description: `Reach ${SITE.name} for online technical support inquiries, partnerships, or press requests.`,
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[var(--surface)] py-14">
        <div className="site-container">
          <div className="mb-10 max-w-2xl">
            <div className="section-kicker">Get in Touch</div>
            <h1 className="m-0 mb-3 text-[clamp(28px,3.6vw,40px)] font-extrabold tracking-tight text-[var(--navy-950)]">
              Contact Us
            </h1>
            <p className="m-0 text-base text-[var(--muted)]">
              Have a question about online support, your account, or press inquiries? Send us a message or reach out directly by email.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <ContactFormClient />

            <aside className="flex flex-col gap-4">
              <div className="rounded-xl border border-[var(--border)] bg-white p-6 shadow-xs">
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[var(--navy-950)]">
                  <Mail size={17} className="text-[var(--blue-600)]" />
                  Support &amp; Press Email
                </div>
                <a
                  href={`mailto:${SITE.supportEmail}`}
                  className="font-mono text-sm font-semibold text-[var(--blue-600)] hover:underline"
                >
                  {SITE.supportEmail}
                </a>
              </div>
              {SITE.phone && (
                <div className="rounded-xl border border-[var(--border)] bg-white p-6 shadow-xs">
                  <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[var(--navy-950)]">
                    <Phone size={17} className="text-[var(--blue-600)]" />
                    Phone / WhatsApp
                  </div>
                  <p className="m-0 font-mono text-sm text-[var(--muted)]">{SITE.phone}</p>
                </div>
              )}
              {SITE.address && (
                <div className="rounded-xl border border-[var(--border)] bg-white p-6 shadow-xs">
                  <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[var(--navy-950)]">
                    <MapPin size={17} className="text-[var(--blue-600)]" />
                    Business Address
                  </div>
                  <p className="m-0 font-mono text-sm text-[var(--muted)]">{SITE.address}</p>
                </div>
              )}
              <div className="rounded-xl border border-[var(--border)] bg-white p-6 shadow-xs">
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[var(--navy-950)]">
                  <Globe size={17} className="text-[var(--blue-600)]" />
                  Global Online Support
                </div>
                <p className="m-0 text-sm text-[var(--muted)]">
                  We assist users worldwide online through live request chat and email.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

