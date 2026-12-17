import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import {
  canEditProfile,
  getProfileBySlug,
  incrementView,
  listMedia,
  listOfferings,
} from '@/lib/repo/profiles';
import { PortfolioView } from '@/components/portfolio/PortfolioView';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const profile = getProfileBySlug(slug);
  if (!profile) return { title: 'Not found' };
  return {
    title: `${profile.displayName}${profile.headline ? ` — ${profile.headline}` : ''}`,
    description: profile.intro || profile.bio.slice(0, 160) || 'UGC creator portfolio',
    robots: profile.status === 'published' ? undefined : { index: false },
  };
}

export default async function PublicPortfolioPage({ params }: Props) {
  const { slug } = await params;
  const profile = getProfileBySlug(slug);
  if (!profile) notFound();

  const user = await getSessionUser();
  const editable = canEditProfile(user, profile);
  const isPublished = profile.status === 'published';

  // Visitors only ever see public items; owners preview exactly that too.
  if (!isPublished && !editable) notFound();

  const media = listMedia(profile.id, true);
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

  if (isPublished && !editable) incrementView(profile.id);

  return (
    <PortfolioView
      profile={profile}
      media={media}
      offerings={offerings}
      agency={agency}
      preview={!isPublished && editable}
      backHref={editable ? `/dashboard/editor?id=${profile.id}` : undefined}
    />
  );
}
