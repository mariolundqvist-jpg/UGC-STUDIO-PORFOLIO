import { cookies } from 'next/headers';
import { en } from './dictionaries/en';
import { sv } from './dictionaries/sv';
import type { Locale } from './types';

export type Dict = typeof en;
export type DictKey = keyof Dict;

export async function getLocale(): Promise<Locale> {
  try {
    const jar = await cookies();
    const value = jar.get('locale')?.value;
    if (value === 'en' || value === 'sv') return value;
  } catch {
    // cookies() unavailable → default English
  }
  return 'en';
}

export async function getDict(): Promise<{
  t: (key: DictKey) => string;
  locale: Locale;
  dict: Dict;
}> {
  const locale = await getLocale();
  const dict: Dict = locale === 'sv' ? (sv as Dict) : en;
  const t = (key: DictKey) => dict[key] ?? en[key];
  return { t, locale, dict };
}
