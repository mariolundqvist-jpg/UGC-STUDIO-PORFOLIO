'use client';

import { createContext, useCallback, useContext, useMemo } from 'react';
import { en } from './dictionaries/en';
import { sv } from './dictionaries/sv';
import type { Locale } from './types';

export type Dict = typeof en;
export type DictKey = keyof Dict;
export type TKey = DictKey;
export const locales: Locale[] = ['en', 'sv'];
export const dictionaries = { en, sv } as const;

interface I18nValue {
  locale: Locale;
  dict: Dict;
  t: (key: DictKey) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  locale,
  dict,
  children,
}: {
  locale: Locale;
  dict: Dict;
  children: React.ReactNode;
}) {
  const t = useCallback((key: DictKey) => dict[key] ?? en[key], [dict]);
  const value = useMemo(() => ({ locale, dict, t }), [locale, dict, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}

export function useT() {
  return useI18n().t;
}

/**
 * Pulls the first field error out of an API error response body.
 * Usage: toast(firstApiError(data, t('error.generic')), 'error')
 */
export function firstApiError(data: unknown, fallback: string): string {
  if (data && typeof data === 'object' && 'errors' in data) {
    const errs = (data as { errors?: unknown }).errors;
    if (errs && typeof errs === 'object') {
      const first = Object.values(errs as Record<string, unknown>)[0];
      if (typeof first === 'string' && first) return first;
    }
  }
  return fallback;
}
