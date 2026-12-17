import Link from 'next/link';
import { ArrowUpRight, Check, Globe, Mail, MapPin } from 'lucide-react';
import type { MediaItem, Offering, Profile } from '@/lib/types';
import { getDict, type DictKey } from '@/lib/i18n-server';
import { cn, formatMoney, sectionOrderKey } from '@/lib/utils';
import { MediaCard } from './MediaCard';
import { ContactForm } from './ContactForm';
import {
  InstagramIcon,
  LinkedinIcon,
  TiktokIcon,
  XIcon,
  YoutubeIcon,
  socialKey,
} from './SocialIcons';

export interface AgencyRef {
  name: string;
  slug: string;
  logo: string | null;
}

interface Props {
  profile: Profile;
  media: MediaItem[];
  offerings: Offering[];
  agency?: AgencyRef | null;
  preview?: boolean;
  backHref?: string;
}

function SocialIcon({ platform, className }: { platform: string; className?: string }) {
  switch (socialKey(platform)) {
    case 'instagram':
      return <InstagramIcon className={className} />;
    case 'youtube':
      return <YoutubeIcon className={className} />;
    case 'tiktok':
      return <TiktokIcon className={className} />;
    case 'linkedin':
      return <LinkedinIcon className={className} />;
    case 'x':
      return <XIcon className={className} />;
    default:
      return <Globe className={className} />;
  }
}

function socialHref(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

const SECTION_LABEL = {
  ugc: 'section.ugc',
  demo: 'section.demo',
  testimonials: 'section.testimonials',
  app: 'section.app',
  ai: 'section.ai',
  other: 'section.other',
} as const;

export async function PortfolioView({ profile, media, offerings, agency, preview, backHref }: Props) {
  const { t } = await getDict();

  const publicMedia = media.filter((m) => m.isPublic);
  const grouped = new Map<string, MediaItem[]>();
  for (const item of publicMedia) {
    if (item.section === 'ai' && !profile.showAiSection) continue;
    const list = grouped.get(item.section) ?? [];
    list.push(item);
    grouped.set(item.section, list);
  }
  const sections = [...grouped.entries()]
    .sort((a, b) => sectionOrderKey(a[0]) - sectionOrderKey(b[0]))
    .map(([key, items]) => ({
      key,
      items: items.sort((a, b) => a.position - b.position),
      label: t(SECTION_LABEL[key as keyof typeof SECTION_LABEL] ?? 'section.other'),
      isAi: key === 'ai',
    }));

  const services = offerings.filter((o) => o.kind === 'service');
  const packages = offerings.filter((o) => o.kind === 'package');
  const hasAbout = Boolean(profile.bio || profile.languages.length || profile.niches.length);
  const contactEmail = profile.contactEmail.trim();
  const showMailto = profile.contactMode === 'email' && Boolean(contactEmail);
  const showForm = profile.contactMode === 'form' || !showMailto;

  const navItems = [
    hasAbout && { href: '#about', label: t('pf.about') },
    sections.length > 0 && { href: '#work', label: t('pf.work') },
    services.length > 0 && { href: '#services', label: t('pf.services') },
    packages.length > 0 && { href: '#packages', label: t('pf.packages') },
    (showMailto || showForm || profile.socials.length > 0) && {
      href: '#contact',
      label: t('pf.contact'),
    },
  ].filter(Boolean) as Array<{ href: string; label: string }>;

  const initials = profile.displayName
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen bg-white text-navy-900">
      {preview && (
        <div className="bg-navy-950 px-4 py-2 text-center text-xs font-semibold text-sky-accent">
          {t('pf.unpublishedBadge')}
          {backHref && (
            <Link href={backHref} className="ml-3 underline hover:text-white">
              {t('actions.edit')}
            </Link>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------ top bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <a href="#top" className="flex min-w-0 items-center gap-2.5">
            {profile.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.photo}
                alt={profile.displayName}
                className="h-8 w-8 rounded-full object-cover ring-2 ring-brand-100"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                {initials}
              </span>
            )}
            <span className="truncate text-sm font-bold text-navy-900">{profile.displayName}</span>
          </a>
          <div className="flex items-center gap-2">
            <nav className="hidden gap-1 md:flex">
              {navItems.map((n) => (
                <a
                  key={n.href}
                  href={n.href}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
                >
                  {n.label}
                </a>
              ))}
            </nav>
            <a
              href="#contact"
              className="rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700"
            >
              {t('actions.contact')}
            </a>
          </div>
        </div>
      </header>

      {/* --------------------------------------------------------------- hero */}
      <section id="top" className="relative overflow-hidden bg-navy-900 text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(800px 380px at 85% -10%, rgba(56,189,248,0.22), transparent 60%), radial-gradient(600px 320px at 0% 120%, rgba(51,102,255,0.25), transparent 65%)',
          }}
        />
        <div className="relative mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-[300px_1fr] md:items-center">
          <div className="mx-auto w-full max-w-[300px]">
            {profile.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.photo}
                alt={profile.displayName}
                className="aspect-square w-full rounded-3xl object-cover shadow-lift ring-4 ring-white/15"
              />
            ) : (
              <div className="flex aspect-square w-full items-center justify-center rounded-3xl bg-white/10 text-6xl font-black text-white/80 ring-4 ring-white/15">
                {initials}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              {profile.location && (
                <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
                  <MapPin className="h-3.5 w-3.5 text-sky-accent" />
                  {profile.location}
                </span>
              )}
              {profile.languages.map((l) => (
                <span
                  key={l}
                  className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5"
                >
                  {l}
                </span>
              ))}
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              {profile.displayName}
            </h1>
            {profile.headline && (
              <p className="mt-2 text-lg font-semibold text-sky-accent sm:text-xl">
                {profile.headline}
              </p>
            )}
            {profile.intro && (
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {profile.intro}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              {sections.length > 0 && (
                <a
                  href="#work"
                  className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-navy-900 transition hover:bg-slate-100"
                >
                  {t('pf.viewWork')}
                </a>
              )}
              <a
                href="#contact"
                className="rounded-xl border border-white/25 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                {t('pf.getInTouch')}
              </a>
            </div>

            {profile.socials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {profile.socials.map((s) => (
                  <a
                    key={`${s.platform}-${s.url}`}
                    href={socialHref(s.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/15"
                  >
                    <SocialIcon platform={s.platform} className="h-3.5 w-3.5" />
                    {s.platform}
                    <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- section nav */}
      {navItems.length > 1 && (
        <nav className="sticky top-14 z-30 border-b border-line bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 py-2.5 sm:px-6">
            {navItems.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
              >
                {n.label}
              </a>
            ))}
          </div>
        </nav>
      )}

      {/* ---------------------------------------------------------------- work */}
      {sections.length > 0 && (
        <section id="work" className="scroll-mt-28 bg-surface py-12 sm:py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <h2 className="section-title">{t('pf.work')}</h2>
            <div className="mt-8 space-y-12">
              {sections.map((section) => (
                <div key={section.key} id={section.key} className="scroll-mt-28">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3
                      className={cn(
                        'text-lg font-extrabold tracking-tight sm:text-xl',
                        section.isAi && 'bg-gradient-to-r from-violet-600 to-brand-500 bg-clip-text text-transparent',
                      )}
                    >
                      {section.label}
                    </h3>
                    <span className="text-xs font-semibold text-slate-400">
                      {section.items.length}
                    </span>
                  </div>
                  {section.isAi && (
                    <p className="mt-1.5 inline-flex rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-700">
                      {t('pf.aiDisclaimer')}
                    </p>
                  )}
                  <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {section.items.map((item) => (
                      <MediaCard key={item.id} item={item} sectionIsAi={section.isAi} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {publicMedia.length === 0 && (
              <p className="mt-6 text-sm text-slate-500">{t('pf.noPublicMedia')}</p>
            )}
          </div>
        </section>
      )}

      {/* --------------------------------------------------------------- about */}
      {hasAbout && (
        <section id="about" className="scroll-mt-28 py-12 sm:py-16">
          <div className="mx-auto grid max-w-5xl gap-10 px-4 sm:px-6 md:grid-cols-[1fr_280px]">
            <div>
              <h2 className="section-title">{t('pf.about')}</h2>
              {profile.bio && (
                <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-slate-600">
                  {profile.bio}
                </p>
              )}
            </div>
            <aside className="space-y-5">
              {profile.languages.length > 0 && (
                <div className="card p-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {t('pf.languages')}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {profile.languages.map((l) => (
                      <span key={l} className="chip">
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {profile.niches.length > 0 && (
                <div className="card p-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {t('pf.niches')}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {profile.niches.map((n) => (
                      <span key={n} className="chip">
                        {n}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div className="card p-5">
                <dl className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <dt className="text-2xl font-extrabold text-brand-600">{publicMedia.length}</dt>
                    <dd className="text-xs font-medium text-slate-500">{t('pf.work')}</dd>
                  </div>
                  <div>
                    <dt className="text-2xl font-extrabold text-brand-600">
                      {profile.viewCount}
                    </dt>
                    <dd className="text-xs font-medium text-slate-500">{t('pf.views')}</dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* ----------------------------------------------------- services/packages */}
      {(services.length > 0 || packages.length > 0) && (
        <section className="bg-surface py-12 sm:py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            {services.length > 0 && (
              <div id="services" className="scroll-mt-28">
                <h2 className="section-title">{t('pf.services')}</h2>
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {services.map((s) => (
                    <OfferingCard key={s.id} offering={s} t={t} />
                  ))}
                </div>
              </div>
            )}
            {packages.length > 0 && (
              <div id="packages" className="mt-12 scroll-mt-28">
                <h2 className="section-title">{t('pf.packages')}</h2>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {packages.map((p) => (
                    <OfferingCard key={p.id} offering={p} t={t} featured={p.highlighted} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------- contact */}
      <section id="contact" className="scroll-mt-28 bg-navy-900 py-14 text-white sm:py-18">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid gap-10 md:grid-cols-[1fr_1.2fr]">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {t('pf.getInTouch')}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {showMailto
                  ? `${t('pf.contactOpensEmail')} ${contactEmail}`
                  : profile.intro || profile.headline}
              </p>
              {profile.socials.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {profile.socials.map((s) => (
                    <a
                      key={`c-${s.platform}-${s.url}`}
                      href={socialHref(s.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                    >
                      <SocialIcon platform={s.platform} className="h-3.5 w-3.5" />
                      {s.platform}
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div>
              {showMailto && (
                <a
                  href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                    `Collaboration with ${profile.displayName}`,
                  )}`}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-white/20 bg-white/10 p-6 transition hover:bg-white/15"
                >
                  <span className="min-w-0">
                    <span className="block text-xs font-bold uppercase tracking-wider text-sky-accent">
                      {t('pf.emailMe')}
                    </span>
                    <span className="mt-1 block truncate text-lg font-bold">{contactEmail}</span>
                  </span>
                  <Mail className="h-6 w-6 shrink-0 text-sky-accent" />
                </a>
              )}
              {showForm && <ContactForm profileId={profile.id} />}
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- footer */}
      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-xs text-slate-400 sm:flex-row sm:px-6 sm:text-left">
          <span>
            {t('pf.madeWith')} ·{' '}
            <Link href="/" className="font-semibold text-brand-600 hover:underline">
              {t('brand.name')}
            </Link>
          </span>
          {agency && (
            <span>
              {t('pf.managedBy')}{' '}
              <Link
                href={`/agency/${agency.slug}`}
                className="font-semibold text-navy-800 hover:text-brand-700"
              >
                {agency.name} →
              </Link>
            </span>
          )}
        </div>
      </footer>
    </div>
  );
}

function OfferingCard({
  offering,
  t,
  featured,
}: {
  offering: Offering;
  t: (key: DictKey) => string;
  featured?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex flex-col rounded-2xl border p-6 shadow-card transition',
        featured
          ? 'border-brand-500 bg-gradient-to-br from-brand-600 to-navy-800 text-white shadow-lift'
          : 'border-line bg-white',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className={cn('font-bold', featured ? 'text-lg text-white' : 'text-navy-900')}>
          {offering.title}
        </h3>
        {offering.kind === 'package' && (
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
              featured ? 'bg-white/20 text-white' : 'bg-brand-50 text-brand-700',
            )}
          >
            {featured ? '★ ' : ''}
            {offering.kind === 'package' ? 'Package' : 'Service'}
          </span>
        )}
      </div>
      {offering.description && (
        <p className={cn('mt-1.5 text-sm leading-relaxed', featured ? 'text-slate-200' : 'text-slate-500')}>
          {offering.description}
        </p>
      )}
      {offering.deliverables.length > 0 && (
        <ul className="mt-4 flex-1 space-y-2">
          {offering.deliverables.map((d, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <Check
                className={cn('mt-0.5 h-4 w-4 shrink-0', featured ? 'text-sky-accent' : 'text-brand-600')}
                strokeWidth={3}
              />
              <span className={featured ? 'text-slate-100' : 'text-navy-800'}>{d}</span>
            </li>
          ))}
        </ul>
      )}
      {offering.price !== null && (
        <p
          className={cn(
            'mt-5 text-xl font-extrabold tracking-tight',
            featured ? 'text-white' : 'text-navy-900',
          )}
        >
          <span className={cn('text-xs font-semibold', featured ? 'text-sky-accent' : 'text-slate-400')}>
            {t('pf.from')}{' '}
          </span>
          {formatMoney(offering.price, offering.currency)}
        </p>
      )}
    </div>
  );
}
