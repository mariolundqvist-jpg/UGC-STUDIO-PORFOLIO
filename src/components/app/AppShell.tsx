'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { BarChart3, Building2, LayoutDashboard, LogOut, MonitorPlay, Settings, Sparkles, Upload } from 'lucide-react';
import { useT } from '@/lib/i18n-client';
import { LanguageSwitcher } from '@/components/site/LanguageSwitcher';
import { cn } from '@/lib/utils';
import type { SessionUser } from '@/lib/types';

export function AppShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const t = useT();
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  }

  const links = [
    { href: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { href: '/dashboard/editor', label: t('actions.edit'), icon: Sparkles },
    { href: '/dashboard/preview', label: t('actions.preview'), icon: MonitorPlay },
    { href: '/dashboard/insights', label: t('nav.insights'), icon: BarChart3 },
    { href: '/dashboard/publish', label: t('actions.publish'), icon: Upload },
    ...(user.role === 'agency'
      ? [{ href: '/dashboard/agency', label: t('nav.agency'), icon: Building2 }]
      : []),
    { href: '/dashboard/account', label: t('nav.account'), icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-navy-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-navy-800 text-sm font-black text-white">
              U
            </span>
            <span className="hidden text-sm sm:block">{t('brand.name')}</span>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition',
                  pathname === l.href
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-navy-800 hover:bg-surface-deep',
                )}
              >
                <l.icon className="h-4 w-4" />
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
            <span className="hidden max-w-[140px] truncate text-xs font-semibold text-slate-500 sm:block">
              {user.name}
            </span>
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="btn-ghost !px-2.5 !py-2"
              aria-label={t('nav.logout')}
              title={t('nav.logout')}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* mobile nav */}
        <nav className="flex gap-1 overflow-x-auto border-t border-line px-3 py-2 lg:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                'flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                pathname === l.href ? 'bg-brand-600 text-white' : 'text-navy-800 hover:bg-brand-50',
              )}
            >
              <l.icon className="h-3.5 w-3.5" />
              {l.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
