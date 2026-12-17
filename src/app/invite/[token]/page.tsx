import Link from 'next/link';
import { redirect } from 'next/navigation';
import { MailWarning } from 'lucide-react';
import { getSessionUser } from '@/lib/auth';
import { getDict } from '@/lib/i18n-server';
import { getInviteByToken } from '@/lib/repo/users';
import { InviteAccept } from '@/components/site/InviteAccept';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ token: string }>;
}

export default async function InvitePage({ params }: Props) {
  const { token } = await params;
  const { t } = await getDict();
  const invite = getInviteByToken(token);
  const user = await getSessionUser();

  const agencyRow = invite
    ? (await import('@/lib/db')).getDb().prepare('SELECT name FROM users WHERE id = ?').get(invite.agencyUserId) as
        | { name: string }
        | undefined
    : undefined;
  const agencyName = agencyRow?.name ?? '';

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-12">
      <div className="card w-full max-w-md p-7 text-center sm:p-8">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <MailWarning className="h-6 w-6" />
        </span>

        {!invite || invite.status !== 'pending' ? (
          <>
            <h1 className="mt-4 text-xl font-extrabold text-navy-900">{t('agency.inviteInvalid')}</h1>
            <Link href="/" className="btn-secondary mt-6 inline-flex w-full">
              {t('actions.back')}
            </Link>
          </>
        ) : (
          <>
            <p className="mt-4 text-xs font-bold uppercase tracking-widest text-brand-600">
              {t('agency.inviteTitle')}
            </p>
            <h1 className="mt-1.5 text-xl font-extrabold text-navy-900">
              {t('agency.inviteAcceptSub')}
            </h1>
            <p className="mt-3 text-sm text-slate-500">
              {agencyName && <strong className="text-navy-900">{agencyName}</strong>} →{' '}
              <span className="rounded bg-surface-deep px-1.5 py-0.5 font-mono text-xs">
                {invite.email}
              </span>
            </p>

            <div className="mt-6">
              {user ? (
                user.email.toLowerCase() === invite.email.toLowerCase() ? (
                  <InviteAccept token={token} />
                ) : (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                    {t('auth.email')}: {user.email} ≠ {invite.email}.{' '}
                    <Link href="/login" className="underline">
                      {t('nav.logout')}
                    </Link>
                  </div>
                )
              ) : (
                <div className="grid gap-2">
                  <Link href={`/signup?invite=${token}`} className="btn-primary w-full !py-3">
                    {t('agency.inviteSignupCta')}
                  </Link>
                  <Link href="/login" className="btn-secondary w-full">
                    {t('agency.inviteLoginCta')}
                  </Link>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
