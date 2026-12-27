import Link from 'next/link';
import Image from 'next/image';
import { PRODUCT_TABS, SITE } from '@/lib/site';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="inline-block" aria-label={`${SITE.name} Home`}>
              <Image
                src="/assets/logo.png"
                alt={`${SITE.name} Logo`}
                width={142}
                height={35}
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="mt-3 max-w-xs text-[13.5px] leading-relaxed text-slate-300/80">
              Semiconductor architecture knowledge base covering LPDDR6, LPDDR5, NVMe SSD, RAM/DRAM, CPU, and GPU technologies with online technical support.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">Explore</h4>
            <ul className="footer-links">
              <li><Link href="/">Products (Home)</Link></li>
              <li><Link href="/newsroom">Newsroom</Link></li>
              <li><Link href="/services">Online Services</Link></li>
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Product Topics</h4>
            <ul className="footer-links">
              {PRODUCT_TABS.map((tab) => (
                <li key={tab.id}>
                  <Link href={`/?tab=${tab.id}`}>{tab.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Legal &amp; Policies</h4>
            <ul className="footer-links">
              <li><Link href="/terms">Terms of Service</Link></li>
              <li><Link href="/privacy">Privacy Policy</Link></li>
              <li><Link href="/refund-policy">Refund Policy</Link></li>
              <li className="pt-2 text-[12.5px] text-slate-400">
                Email: {SITE.supportEmail}
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{SITE.copyright}</span>
          <span>
            YMT C XMT is an independent website and is not affiliated with YMTC or CXMT. Shares are prepaid service credits, not equity or an investment.
          </span>
        </div>
      </div>
    </footer>
  );
}

