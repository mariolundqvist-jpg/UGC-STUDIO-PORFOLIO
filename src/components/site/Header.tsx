'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { useT } from '@/lib/i18n-client';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from './LanguageSwitcher';
import type { SessionUser } from '@/lib/types';

export function Header({ user }: { user: SessionUser | null }) {
  const t = useT();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  async function logout() {
    setLoggingOut(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  }

  const navLinks = [
    { href: '/#features', label: t('nav.features') },
    { href: '/pricing', label: t('nav.pricing') },
    { href: '/#samples', label: t('nav.examples') },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight text-navy-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-navy-800 text-sm font-black text-white shadow-sm">
            U
          </span>
          <span className="text-[15px]">{t('brand.name')}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-navy-800 transition hover:bg-brand-50 hover:text-brand-700"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <LanguageSwitcher />
          {user ? (
            <>
              <Link href="/dashboard" className="btn-ghost">
                {t('nav.dashboard')}
              </Link>
              <button type="button" onClick={logout} className="btn-secondary !py-2" disabled={loggingOut}>
                <LogOut className="h-4 w-4" />
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">
                {t('nav.login')}
              </Link>
              <Link href="/signup" className="btn-primary !py-2">
                {t('nav.signup')}
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="btn-ghost md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2.5 text-sm font-medium text-navy-800 hover:bg-brand-50">
                {l.label}
              </Link>
            ))}
            <div className="my-2 h-px bg-line" />
            <div className="flex items-center justify-between px-3">
              <LanguageSwitcher />
              {user ? (
                <div className="flex gap-2">
                  <Link href="/dashboard" className="btn-secondary !py-2 text-xs">
                    {t('nav.dashboard')}
                  </Link>
                  <button type="button" onClick={logout} className="btn-ghost !py-2 text-xs">
                    {t('nav.logout')}
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link href="/login" className="btn-secondary !py-2 text-xs">
                    {t('nav.login')}
                  </Link>
                  <Link href="/signup" className="btn-primary !py-2 text-xs">
                    {t('nav.signup')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
