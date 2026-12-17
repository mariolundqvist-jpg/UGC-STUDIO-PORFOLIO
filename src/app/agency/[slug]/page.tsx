import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Globe, MapPin, Users } from 'lucide-react';
import { getDb } from '@/lib/db';
import { getDict } from '@/lib/i18n-server';
import { listMedia, rosterProfiles } from '@/lib/repo/profiles';
import type { Profile } from '@/lib/types';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

interface AgencyRow {
  id: string;
  name: string;
  description: string | null;
  website: string | null;
  logo: string | null;
}

async function getAgency(slug: string): Promise<AgencyRow | null> {
  const row = getDb()
    .prepare(
      `SELECT id, agency_name AS name, agency_description AS description,
              agency_website AS website, agency_logo AS logo
       FROM users WHERE agency_slug = ? AND role = 'agency' AND deleted_at IS NULL`,
    )
    .get(slug) as AgencyRow | undefined;
  return row ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const agency = await getAgency(slug);
  if (!agency) return { title: 'Not found' };
  return {
    title: `${agency.name} — creators`,
    description: agency.description || `Creator roster of ${agency.name}`,
  };
}

export default async function AgencyRosterPage({ params }: Props) {
  const { slug } = await params;
  const agency = await getAgency(slug);
  if (!agency) notFound();

  const { t } = await getDict();
  const creators = rosterProfiles(agency.id);

  const cards = creators.map((profile: Profile) => {
    const media = listMedia(profile.id, true);
    const thumb = media[0] ?? null;
    return { profile, thumb, count: media.length };
  });

  return (
    <div className="min-h-screen bg-surface">
      {/* Agency header */}
      <header className="bg-navy-900 text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 h-64"
          style={{
            background:
              'radial-gradient(700px 260px at 50% -30%, rgba(56,189,248,0.2), transparent 65%)',
          }}
        />
        <div className="relative mx-auto max-w-5xl px-4 py-14 sm:px-6">
          <div className="flex items-center gap-4">
            {agency.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={agency.logo}
                alt={agency.name}
                className="h-14 w-14 rounded-2xl object-cover ring-2 ring-white/20"
              />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-xl font-black ring-2 ring-white/20">
                {agency.name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-sky-accent">
                {t('pf.managedBy')}
              </p>
              <h1 className="text-3xl font-extrabold tracking-tight">{agency.name}</h1>
            </div>
          </div>
          {agency.description && (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {agency.description}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> {cards.length} {t('agency.colCreator').toLowerCase()}
            </span>
            {agency.website && (
              <a
                href={agency.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sky-accent hover:underline"
              >
                <Globe className="h-3.5 w-3.5" /> {agency.website.replace(/^https?:\/\//, '')}
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <h2 className="section-title">{t('agency.rosterTitle')}</h2>
        <p className="mt-2 text-slate-500">{t('agency.rosterSub')}</p>

        {cards.length === 0 ? (
          <div className="card mt-8 p-10 text-center text-sm text-slate-500">
            {t('agency.rosterEmpty')}
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map(({ profile, thumb, count }) => (
              <Link
                key={profile.id}
                href={`/p/${profile.slug}`}
                className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <div className="aspect-[16/11] overflow-hidden bg-navy-900">
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={
                        thumb.source === 'upload'
                          ? `/api/media/file/${thumb.filePath?.split('/').pop()}`
                          : thumb.externalUrl!
                      }
                      alt={profile.displayName}
                      className="h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-105 group-hover:opacity-100"
                      loading="lazy"
                    />
                  ) : profile.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.photo}
                      alt={profile.displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-4xl font-black text-white/30">
                      {profile.displayName.slice(0, 1)}
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-navy-900 group-hover:text-brand-700">
                      {profile.displayName}
                    </h3>
                    <span className="text-xs font-semibold text-slate-400">{count} →</span>
                  </div>
                  {profile.headline && (
                    <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">{profile.headline}</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {profile.location && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                        <MapPin className="h-3 w-3" /> {profile.location}
                      </span>
                    )}
                    {profile.languages.slice(0, 3).map((l) => (
                      <span key={l} className="chip !py-0.5 !text-[10px]">
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-line bg-white py-6 text-center text-xs text-slate-400">
        {t('pf.madeWith')} ·{' '}
        <Link href="/" className="font-semibold text-brand-600 hover:underline">
          {t('brand.name')}
        </Link>
      </footer>
    </div>
  );
}
