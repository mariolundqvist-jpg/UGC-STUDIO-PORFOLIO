import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getSessionUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { getDict } from '@/lib/i18n-server';
import {
  canEditProfile,
  getProfileById,
  listMedia,
  listOfferings,
  listProfilesForUser,
} from '@/lib/repo/profiles';
import { PortfolioView } from '@/components/portfolio/PortfolioView';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ id?: string }>;
}

export default async function PreviewPage({ searchParams }: Props) {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  const { id } = await searchParams;
  const { t } = await getDict();

  const profiles = listProfilesForUser(user);
  const requested = id ? getProfileById(id) : null;
  const profile =
    requested && canEditProfile(user, requested)
      ? requested
      : profiles[0] && canEditProfile(user, profiles[0])
        ? profiles[0]
        : null;

  if (!profile) redirect('/dashboard');

  const media = listMedia(profile.id, true); // exactly what visitors will see
  const offerings = listOfferings(profile.id);

  let agency: { name: string; slug: string; logo: string | null } | null = null;
  if (profile.agencyUserId) {
    const row = getDb()
      .prepare('SELECT agency_name, agency_slug, agency_logo FROM users WHERE id = ?')
      .get(profile.agencyUserId) as
      | { agency_name: string | null; agency_slug: string | null; agency_logo: string | null }
      | undefined;
    if (row?.agency_name && row.agency_slug) {
      agency = { name: row.agency_name, slug: row.agency_slug, logo: row.agency_logo };
    }
  }

  return (
    <div className="-mx-4 overflow-hidden border border-line sm:-mx-6">
      <div className="flex items-center justify-between bg-white px-4 py-2.5 text-xs font-semibold text-slate-500 sm:px-6">
        <span>{t('settings.previewNote')}</span>
        <Link href={`/dashboard/editor?id=${profile.id}`} className="inline-flex items-center gap-1 text-brand-600 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> {t('editor.title')}
        </Link>
      </div>
      <PortfolioView
        profile={profile}
        media={media}
        offerings={offerings}
        agency={agency}
        preview={profile.status !== 'published'}
        backHref={`/dashboard/editor?id=${profile.id}`}
      />
    </div>
  );
}
