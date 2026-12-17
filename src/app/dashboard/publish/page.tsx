import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getDict } from '@/lib/i18n-server';
import {
  canEditProfile,
  getProfileById,
  getProfileDetail,
  listProfilesForUser,
} from '@/lib/repo/profiles';
import { paymentMode } from '@/lib/payments';
import { completeness } from '@/lib/utils';
import { PublishPanel } from '@/components/publish/PublishPanel';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ id?: string }>;
}

export default async function PublishPage({ searchParams }: Props) {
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

  const detail = getProfileDetail(profile.id)!;
  const comp = completeness(detail.profile, detail.media, detail.offerings);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
          {t('publish.title')}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{t('publish.sub')}</p>
      </div>
      <PublishPanel initial={detail} mode={paymentMode()} checks={comp.checks} score={comp.score} />
    </div>
  );
}
