'use client';

import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n-client';
import { cn } from '@/lib/utils';

/** Sets the locale cookie and refreshes the current route server-side. */
export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale } = useI18n();
  const router = useRouter();

  function setLocale(next: 'en' | 'sv') {
    document.cookie = `locale=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    router.refresh();
  }

  return (
    <div
      className={cn(
        'flex items-center rounded-full border border-line bg-white p-0.5 text-xs font-semibold shadow-sm',
        compact && 'text-[11px]',
      )}
      role="group"
      aria-label="Language"
    >
      {(['en', 'sv'] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLocale(l)}
          className={cn(
            'rounded-full px-2.5 py-1 transition',
            locale === l ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-500 hover:text-navy-900',
          )}
          aria-pressed={locale === l}
        >
          {l === 'en' ? 'EN' : 'SV'}
        </button>
      ))}
    </div>
  );
}
