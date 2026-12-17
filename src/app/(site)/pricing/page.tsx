import Link from 'next/link';
import { Check, HelpCircle } from 'lucide-react';
import { getDict } from '@/lib/i18n-server';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function PricingPage() {
  const t = (await getDict()).t;
  const user = await getSessionUser();

  const included = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => t(`pricing.inc${n}` as 'pricing.inc1'));
  const faqs = [1, 2, 3].map((n) => ({
    q: t(`pricing.faq${n}q` as 'pricing.faq1q'),
    a: t(`pricing.faq${n}a` as 'pricing.faq1a'),
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-navy-900 sm:text-5xl">
          {t('pricing.title')}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-slate-500">{t('pricing.subtitle')}</p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Price card */}
        <div className="relative overflow-hidden rounded-3xl bg-navy-900 p-8 text-white shadow-lift">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(500px 240px at 80% 0%, rgba(56,189,248,0.25), transparent 60%)',
            }}
          />
          <p className="relative text-sm font-semibold uppercase tracking-wider text-sky-accent">
            {t('publish.unlockTitle')}
          </p>
          <p className="relative mt-3 text-5xl font-extrabold tracking-tight">{t('pricing.price')}</p>
          <p className="relative mt-1 text-sm text-slate-400">{t('pricing.priceLabel')}</p>
          <Link
            href={user ? '/dashboard' : '/signup'}
            className="relative mt-7 inline-flex w-full items-center justify-center rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-navy-900 transition hover:bg-slate-100"
          >
            {t('pricing.cta')}
          </Link>
          <p className="relative mt-4 text-xs leading-relaxed text-slate-400">{t('pricing.note')}</p>
        </div>

        {/* Included + FAQ */}
        <div className="card p-8">
          <h2 className="font-bold text-navy-900">{t('pricing.includedTitle')}</h2>
          <ul className="mt-4 grid gap-2.5">
            {included.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-navy-800">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* FAQ */}
      <div className="mt-14">
        <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-navy-900">
          <HelpCircle className="h-6 w-6 text-brand-600" />
          {t('pricing.faqTitle')}
        </h2>
        <div className="mt-6 grid gap-4">
          {faqs.map((f) => (
            <details key={f.q} className="card group px-6 py-5">
              <summary className="cursor-pointer list-none font-semibold text-navy-900 marker:hidden">
                {f.q}
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-500">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
