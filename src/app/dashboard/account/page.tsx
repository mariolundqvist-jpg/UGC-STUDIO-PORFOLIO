import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getDict } from '@/lib/i18n-server';
import { AccountPanel } from '@/components/account/AccountPanel';

export const dynamic = 'force-dynamic';

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  const { t } = await getDict();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
          {t('account.title')}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{t('account.sub')}</p>
      </div>
      <AccountPanel
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          locale: user.locale,
          agencyName: user.agencyName ?? '',
          agencyDescription: user.agencyDescription ?? '',
          agencyWebsite: user.agencyWebsite ?? '',
        }}
      />
    </div>
  );
}
