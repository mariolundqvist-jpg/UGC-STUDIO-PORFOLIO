'use client';

import Link from 'next/link';
import { useT } from '@/lib/i18n-client';

export function Footer() {
  const t = useT();
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xs">
            <div className="flex items-center gap-2.5 font-bold text-navy-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-navy-800 text-sm font-black text-white">
                U
              </span>
              {t('brand.name')}
            </div>
            <p className="mt-2 text-sm text-slate-500">{t('footer.tagline')}</p>
          </div>
          <div className="flex gap-12 text-sm">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t('footer.product')}
              </span>
              <Link href="/#features" className="text-navy-800 hover:text-brand-700">
                {t('nav.features')}
              </Link>
              <Link href="/pricing" className="text-navy-800 hover:text-brand-700">
                {t('nav.pricing')}
              </Link>
              <Link href="/#samples" className="text-navy-800 hover:text-brand-700">
                {t('nav.examples')}
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t('footer.resources')}
              </span>
              <Link href="/login" className="text-navy-800 hover:text-brand-700">
                {t('footer.login')}
              </Link>
              <Link href="/signup" className="text-navy-800 hover:text-brand-700">
                {t('footer.signup')}
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-line pt-5 text-xs text-slate-400">
          © {new Date().getFullYear()} {t('brand.name')}. {t('footer.rights')}
        </div>
      </div>
    </footer>
  );
}
