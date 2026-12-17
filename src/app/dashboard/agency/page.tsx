import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getDict } from '@/lib/i18n-server';
import { AgencyPanel } from '@/components/agency/AgencyPanel';

export const dynamic = 'force-dynamic';

export default async function AgencyDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  const { t } = await getDict();
  if (user.role !== 'agency') redirect('/dashboard');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            {t('agency.title')}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t('agency.sub')}</p>
        </div>
        <a
          href={`/agency/${user.agencySlug}`}
          target="_blank"
          rel="noreferrer"
          className="btn-secondary !py-2 !text-xs"
        >
          {t('dash.viewRoster')} ↗
        </a>
      </div>

      <AgencyPanel
        agency={{
          name: user.agencyName ?? user.name,
          slug: user.agencySlug ?? '',
          description: user.agencyDescription ?? '',
          website: user.agencyWebsite ?? '',
          logo: user.agencyLogo ?? '',
        }}
      />
    </div>
  );
}
