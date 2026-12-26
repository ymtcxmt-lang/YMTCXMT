'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  Coins,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Shield,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';
import { SITE } from '@/lib/site';

interface SiteHeaderProps {
  transparent?: boolean;
}

const NAV_LINKS = [
  { href: '/', label: 'Products' },
  { href: '/newsroom', label: 'Newsroom' },
  { href: '/services', label: 'Services' },
];

function getInitials(name: string, email: string): string {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function SiteHeader({ transparent = false }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, loading, signOut } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!profileOpen) return;
    const onClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProfileOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [profileOpen]);

  const handleSignOut = async () => {
    await signOut();
    setProfileOpen(false);
    router.push('/');
    router.refresh();
  };

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const isLightOverlay = transparent && !scrolled;

  const headerClass = [
    'site-header',
    transparent ? 'header-transparent' : '',
    scrolled ? 'scrolled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <header className={headerClass}>
      <div className="site-container header-inner">
        <Link href="/" className="brand-logo-link" aria-label={`${SITE.name} Home`}>
          <Image
            src="/assets/logo.png"
            alt={`${SITE.name} Logo`}
            width={146}
            height={36}
            priority
            className="brand-logo brand-logo-light"
          />
          <Image
            src="/assets/logo-dark.png"
            alt={`${SITE.name} Logo`}
            width={146}
            height={36}
            priority
            className="brand-logo brand-logo-dark"
          />
        </Link>

        <nav
          id="primary-nav"
          className={`primary-nav ${menuOpen ? 'open' : ''}`}
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-link ${isActive(link.href) ? 'active' : ''}`}
              aria-current={isActive(link.href) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
          {!loading && !profile && (
            <Link href="/login" className="nav-link mobile-only">
              Login / Account
            </Link>
          )}
        </nav>

        <div className="header-actions">
          {loading ? (
            <div
              aria-hidden="true"
              className={`h-11 w-11 animate-pulse rounded-full ${
                isLightOverlay ? 'bg-white/25' : 'bg-slate-200'
              }`}
            />
          ) : profile ? (
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label="Open profile menu"
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full border text-sm font-extrabold transition ${
                  isLightOverlay
                    ? 'border-white/50 bg-white/15 text-white hover:bg-white/25'
                    : 'border-[#DCEBFA] bg-[var(--navy-900)] text-white shadow-xs hover:bg-[var(--blue-600)]'
                }`}
              >
                {profile.full_name ? getInitials(profile.full_name, profile.email) : <UserIcon size={18} />}
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2.5 w-72 overflow-hidden rounded-2xl border border-[var(--border)] bg-white text-[var(--ink)] shadow-xl"
                >
                  <div className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--navy-900)] text-xs font-extrabold text-white">
                        {getInitials(profile.full_name, profile.email)}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-[var(--navy-950)]">
                          {profile.full_name || 'User Account'}
                        </div>
                        <div className="truncate text-xs text-[var(--muted)]">{profile.email}</div>
                      </div>
                    </div>

                    {(profile.country || profile.mobile) && (
                      <div className="mt-2 truncate font-mono text-[11px] text-[var(--muted)]">
                        {profile.country}
                        {profile.mobile ? ` · ${profile.country_code} ${profile.mobile}` : ''}
                      </div>
                    )}

                    <div className="mt-2.5 flex items-center gap-2">
                      <span className="badge badge-info font-mono">
                        {profile.token_balance} Tokens
                      </span>
                      {profile.held_tokens > 0 && (
                        <span className="badge border border-amber-200 bg-amber-50 font-mono text-amber-800">
                          {profile.held_tokens} Held
                        </span>
                      )}
                      {profile.role === 'admin' && (
                        <span className="badge badge-category uppercase">Admin</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col p-1.5 text-sm">
                    <Link
                      href="/dashboard"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex min-h-[42px] items-center gap-2.5 rounded-lg px-3 font-semibold text-[var(--ink)] transition hover:bg-[var(--blue-50)] hover:text-[var(--blue-600)]"
                    >
                      <LayoutDashboard size={16} />
                      My Profile &amp; Dashboard
                    </Link>
                    <Link
                      href="/dashboard/buy-tokens"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex min-h-[42px] items-center gap-2.5 rounded-lg px-3 font-semibold text-[var(--ink)] transition hover:bg-[var(--blue-50)] hover:text-[var(--blue-600)]"
                    >
                      <Coins size={16} />
                      Buy Tokens
                    </Link>
                    <Link
                      href="/dashboard/requests"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex min-h-[42px] items-center gap-2.5 rounded-lg px-3 font-semibold text-[var(--ink)] transition hover:bg-[var(--blue-50)] hover:text-[var(--blue-600)]"
                    >
                      <MessageSquareText size={16} />
                      My Requests
                    </Link>
                    {profile.role === 'admin' && (
                      <Link
                        href="/admin"
                        role="menuitem"
                        onClick={() => setProfileOpen(false)}
                        className="flex min-h-[42px] items-center gap-2.5 rounded-lg px-3 font-semibold text-[var(--blue-600)] transition hover:bg-[var(--blue-50)]"
                      >
                        <Shield size={16} />
                        Admin Panel
                      </Link>
                    )}

                    <div className="my-1 border-t border-[var(--border)]" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="flex min-h-[42px] w-full items-center gap-2.5 rounded-lg px-3 text-left font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className={`btn btn-sm btn-desktop ${
                isLightOverlay ? 'btn-ghost-light' : 'btn-primary'
              }`}
            >
              Login / Account
            </Link>
          )}

          <button
            type="button"
            className="mobile-toggle"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
