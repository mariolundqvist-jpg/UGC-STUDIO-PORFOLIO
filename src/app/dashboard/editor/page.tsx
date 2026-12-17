import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Eye, Upload } from 'lucide-react';
import { getSessionUser } from '@/lib/auth';
import { getDict } from '@/lib/i18n-server';
import { canEditProfile, getProfileDetail, getProfileById, listProfilesForUser } from '@/lib/repo/profiles';
import { Editor } from '@/components/editor/Editor';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ id?: string }>;
}

export default async function EditorPage({ searchParams }: Props) {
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
            {t('editor.title')}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">{profile.displayName}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/dashboard/preview?id=${profile.id}`} className="btn-secondary !py-2 !text-xs">
            <Eye className="h-3.5 w-3.5" />
            {t('actions.preview')}
          </Link>
          <Link href={`/dashboard/publish?id=${profile.id}`} className="btn-primary !py-2 !text-xs">
            <Upload className="h-3.5 w-3.5" />
            {t('actions.publish')}
          </Link>
        </div>
      </div>

      <Editor initial={detail} aiConfigured={Boolean(process.env.AI_API_KEY)} />
    </div>
  );
}
