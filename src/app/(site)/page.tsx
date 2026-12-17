import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Film,
  Layers,
  MonitorSmartphone,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { getDict } from '@/lib/i18n-server';
import { getSessionUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { listMedia } from '@/lib/repo/profiles';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

async function sampleProfiles() {
  try {
    const rows = getDb()
      .prepare(
        `SELECT * FROM profiles WHERE status = 'published' ORDER BY published_at DESC LIMIT 3`,
      )
      .all() as Array<{ id: string; slug: string; display_name: string; headline: string; photo: string }>;
    return rows.map((r) => ({
      slug: r.slug,
      name: r.display_name,
      headline: r.headline,
      photo: r.photo,
      thumb: listMedia(r.id, true)[0] ?? null,
    }));
  } catch {
    return [];
  }
}

const heroShots = [
  { src: '/samples/work-skincare.jpg', className: 'left-0 top-4 w-[46%] rotate-[-6deg]' },
  { src: '/samples/work-coffee.jpg', className: 'right-0 top-0 w-[48%] rotate-[5deg]' },
  { src: '/samples/creator-alva.jpg', className: 'bottom-0 left-[26%] w-[46%] rotate-[2deg]' },
];

export default async function LandingPage() {
  const t = (await getDict()).t;
  const user = await getSessionUser();
  const samples = await sampleProfiles();

  const features = [
    { icon: MonitorSmartphone, title: t('feature.mediaTitle'), desc: t('feature.mediaDesc') },
    { icon: Sparkles, title: t('feature.aiTitle'), desc: t('feature.aiDesc') },
    { icon: Users, title: t('feature.agencyTitle'), desc: t('feature.agencyDesc') },
    { icon: Layers, title: t('feature.i18nTitle'), desc: t('feature.i18nDesc') },
    { icon: Film, title: t('feature.contactTitle'), desc: t('feature.contactDesc') },
    { icon: ShieldCheck, title: t('feature.privacyTitle'), desc: t('feature.privacyDesc') },
  ];

  const steps = [
    { n: 1, title: t('landing.step1Title'), desc: t('landing.step1Desc') },
    { n: 2, title: t('landing.step2Title'), desc: t('landing.step2Desc') },
    { n: 3, title: t('landing.step3Title'), desc: t('landing.step3Desc') },
  ];

  return (
    <>
      {/* ---------------------------------------------------------------- HERO */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(900px 420px at 82% -8%, rgba(56,189,248,0.22), transparent 60%), radial-gradient(700px 380px at 8% 110%, rgba(51,102,255,0.28), transparent 60%)',
          }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pb-28 lg:pt-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-sky-accent">
              <Sparkles className="h-3.5 w-3.5" />
              {t('landing.heroBadge')}
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              {t('landing.heroTitle')}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {t('landing.heroSub')}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={user ? '/dashboard' : '/signup'}
                className="btn-primary !bg-white !text-navy-900 hover:!bg-slate-100 !px-6 !py-3.5 !text-base"
              >
                {t('actions.createPortfolio')}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#samples"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-white/10"
              >
                {t('landing.ctaSecondary')}
              </Link>
            </div>
            <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-slate-400">
              {[t('landing.heroStat1'), t('landing.heroStat2'), t('landing.heroStat3')].map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-sky-accent" />
                  <span>{s}</span>
                </div>
              ))}
            </dl>
          </div>

          {/* Visual: stacked portfolio cards */}
          <div className="relative mx-auto h-[340px] w-full max-w-[440px] sm:h-[400px]" aria-hidden>
            <div className="absolute inset-x-6 top-6 bottom-0 rounded-3xl border border-white/10 bg-white/5 shadow-lift backdrop-blur-sm" />
            {heroShots.map((shot, i) => (
              <div
                key={shot.src}
                className={cn(
                  'absolute overflow-hidden rounded-2xl border-4 border-white/90 shadow-lift',
                  shot.className,
                )}
                style={{ animation: `fade-up 0.6s ease-out ${0.15 * i}s both` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={shot.src}
                  alt=""
                  className="aspect-[3/4] w-full object-cover"
                  loading="eager"
                />
              </div>
            ))}
            <div className="absolute bottom-5 right-2 rounded-2xl bg-white px-4 py-3 text-navy-900 shadow-lift">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-600">
                {t('publish.unlockLabel')}
              </p>
              <p className="text-xl font-extrabold">{t('publish.unlockPrice')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- HOW IT WORKS */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <h2 className="section-title text-center">{t('landing.howTitle')}</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-500">{t('landing.howSub')}</p>
        <ol className="mt-10 grid gap-5 sm:grid-cols-3">
          {steps.map((step) => (
            <li key={step.n} className="card p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white">
                {step.n}
              </span>
              <h3 className="mt-4 font-bold text-navy-900">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{step.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ------------------------------------------------------------ FEATURES */}
      <section id="features" className="scroll-mt-20 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="section-title">{t('landing.featuresTitle')}</h2>
          <p className="mt-3 max-w-2xl text-slate-500">{t('landing.featuresSub')}</p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="group card p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-bold text-navy-900">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- SAMPLES */}
      <section id="samples" className="scroll-mt-20 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="section-title">{t('landing.samplesTitle')}</h2>
              <p className="mt-2 text-slate-500">{t('landing.samplesSub')}</p>
            </div>
          </div>
          {samples.length > 0 ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {samples.map((s) => (
                <Link
                  key={s.slug}
                  href={`/p/${s.slug}`}
                  className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-navy-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {s.thumb && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={
                          s.thumb.source === 'upload'
                            ? `/api/media/file/${s.thumb.filePath?.split('/').pop()}`
                            : s.thumb.externalUrl!
                        }
                        alt=""
                        className="h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-105 group-hover:opacity-100"
                      />
                    )}
                    {!s.thumb && s.photo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.photo} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="p-5">
                    <p className="font-bold text-navy-900 group-hover:text-brand-700">{s.name}</p>
                    <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">{s.headline}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-600">
                      {t('actions.preview')} <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="card mt-8 p-8 text-center text-sm text-slate-500">
              Run <code className="rounded bg-surface-deep px-1.5 py-0.5 font-mono text-navy-800">npm run seed</code>{' '}
              to load the sample portfolios.
            </div>
          )}
        </div>
      </section>

      {/* --------------------------------------------------------------- CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-navy-900 px-6 py-14 text-center text-white sm:px-12">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(600px 260px at 50% -20%, rgba(56,189,248,0.25), transparent 65%)',
            }}
          />
          <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('pricing.title')}
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-slate-300">{t('pricing.subtitle')}</p>
          <div className="relative mt-7 flex flex-wrap items-center justify-center gap-4">
            <Link
              href={user ? '/dashboard' : '/signup'}
              className="btn-primary !bg-white !text-navy-900 hover:!bg-slate-100 !px-6 !py-3.5 !text-base"
            >
              {t('pricing.cta')}
            </Link>
            <Link href="/pricing" className="text-sm font-semibold text-sky-accent hover:underline">
              {t('nav.pricing')} →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
