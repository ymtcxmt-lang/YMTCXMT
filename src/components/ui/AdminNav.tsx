'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CreditCard, FileEdit, LayoutDashboard, MapPin, MessageSquareText, Newspaper, Users } from 'lucide-react';

const ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/blog', label: 'Blog & Articles', icon: Newspaper },
  { href: '/admin/payments', label: 'Payments', icon: CreditCard },
  { href: '/admin/users', label: 'Users & Shares', icon: Users },
  { href: '/admin/requests', label: 'Requests', icon: MessageSquareText },
  { href: '/admin/repair-centers', label: 'Repair Centers', icon: MapPin },
  { href: '/admin/content', label: 'Packs & Wallet', icon: FileEdit },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="mb-8 flex flex-wrap gap-2 border-b border-[var(--border)] pb-3" aria-label="Admin navigation">
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 text-sm font-semibold transition ${
              active
                ? 'bg-[var(--navy-900)] text-white shadow-xs'
                : 'bg-white text-[var(--body)] border border-[var(--border)] hover:border-[var(--blue-400)] hover:text-[var(--blue-600)]'
            }`}
          >
            <Icon size={16} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

