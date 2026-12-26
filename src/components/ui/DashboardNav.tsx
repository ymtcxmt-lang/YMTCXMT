'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Coins, LayoutDashboard, MessageSquareText } from 'lucide-react';

const ITEMS = [
  { href: '/dashboard', label: 'Overview & Ledger', icon: LayoutDashboard },
  { href: '/dashboard/buy-tokens', label: 'Buy Tokens', icon: Coins },
  { href: '/dashboard/requests', label: 'My Requests', icon: MessageSquareText },
];

export function DashboardNav() {
  const pathname = usePathname();
  return (
    <nav className="mb-8 flex flex-wrap gap-2 border-b border-[var(--border)] pb-3" aria-label="Dashboard navigation">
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

