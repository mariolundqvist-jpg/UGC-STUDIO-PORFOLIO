import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BarChart3, Eye, Inbox, MessageSquare, Rocket, TrendingUp } from 'lucide-react';
import { getSessionUser } from '@/lib/auth';
import { getDict } from '@/lib/i18n-server';
import { getProfileDetail, listProfilesForUser, viewHistory } from '@/lib/repo/profiles';
import { cn, formatDate } from '@/lib/utils';
import { NewPortfolioButton } from '@/components/dashboard/NewPortfolioButton';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ id?: string }>;
}

export default async function InsightsPage({ searchParams }: Props) {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  const { id } = await searchParams;
  const { t } = await getDict();

  const profiles = listProfilesForUser(user);
  if (profiles.length === 0) {
    return (
      <div className="card p-10 text-center">
        <BarChart3 className="mx-auto h-8 w-8 text-slate-300" />
        <p className="mt-3 text-sm text-slate-500">{t('dash.noPortfolio')}</p>
        <div className="mt-4 flex justify-center">
          <NewPortfolioButton />
        </div>
      </div>
    );
  }

  const profile = profiles.find((p) => p.id === id) ?? profiles[0];
  const detail = getProfileDetail(profile.id)!;
  const history = viewHistory(profile.id, 30);

  const last30 = history.reduce((sum, h) => sum + h.views, 0);
  const top = history.reduce((best, h) => (h.views > best.views ? h : best), history[0]);
  const max = Math.max(...history.map((h) => h.views), 1);
  const unread = detail.messages.filter((m) => !m.isRead).length;

  const stats = [
    { label: t('insights.totalViews'), value: profile.viewCount, icon: Eye },
    { label: t('insights.last30'), value: last30, icon: TrendingUp },
    { label: t('insights.messages'), value: detail.messages.length, icon: Inbox, sub: unread ? `${unread} ${t('contact.unread')}` : undefined },
    {
      label: t('insights.topDay'),
      value: top.views > 0 ? top.views : '—',
      icon: MessageSquare,
      sub: top.views > 0 ? top.day : undefined,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            {t('insights.title')}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t('insights.sub')}</p>
        </div>
        <Link href={`/dashboard/publish?id=${profile.id}`} className="btn-secondary !py-2 !text-xs">
          <Rocket className="h-3.5 w-3.5" /> {t('actions.publish')}
        </Link>
      </div>

      {/* portfolio selector */}
      {profiles.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {profiles.map((p) => (
            <Link
              key={p.id}
              href={`/dashboard/insights?id=${p.id}`}
              className={cn(
                'rounded-full border px-4 py-2 text-xs font-bold transition',
                p.id === profile.id
                  ? 'border-brand-600 bg-brand-600 text-white'
                  : 'border-line bg-white text-navy-800 hover:border-brand-300',
              )}
            >
              {p.displayName}
            </Link>
          ))}
        </div>
      )}

      {/* stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{s.label}</p>
              <s.icon className="h-4 w-4 text-brand-500" />
            </div>
            <p className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900">{s.value}</p>
            {s.sub && <p className="mt-0.5 text-xs text-slate-400">{s.sub}</p>}
          </div>
        ))}
      </div>

      {/* chart */}
      <div className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-extrabold text-navy-900">{t('insights.last30')}</h2>
          <div className="flex items-center gap-3 text-xs font-semibold text-slate-400">
            <span>
              {t('insights.perDay')}: {(last30 / 30).toFixed(1)}
            </span>
            {profile.publishedAt && (
              <span>
                {t('insights.publishedSince')}: {formatDate(profile.publishedAt)}
              </span>
            )}
          </div>
        </div>

        {last30 === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-brand-300 bg-brand-50/50 px-4 py-6 text-center text-sm font-medium text-brand-800">
            {t('insights.noData')}
          </div>
        ) : (
          <>
            <div className="mt-6 flex h-44 items-end gap-[3px] sm:gap-1.5">
              {history.map((h) => (
                <div
                  key={h.day}
                  className="group relative flex-1 rounded-t-md transition-colors"
                  style={{
                    height: `${Math.max((h.views / max) * 100, h.views > 0 ? 6 : 2)}%`,
                    backgroundColor: h.views > 0 ? undefined : '#EDF2F9',
                  }}
                  title={`${h.day}: ${h.views}`}
                >
                  {h.views > 0 && (
                    <div className="h-full w-full rounded-t-md bg-gradient-to-t from-brand-600 to-brand-400 transition group-hover:from-navy-800 group-hover:to-brand-500" />
                  )}
                  <span className="pointer-events-none absolute -top-6 left-1/2 hidden -translate-x-1/2 rounded bg-navy-900 px-1.5 py-0.5 text-[10px] font-bold text-white group-hover:block">
                    {h.views}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[11px] font-medium text-slate-400">
              <span>{history[0].day}</span>
              <span>{history[Math.floor(history.length / 2)].day}</span>
              <span>{history[history.length - 1].day}</span>
            </div>
          </>
        )}
      </div>

      {/* quick actions */}
      <div className="flex flex-wrap gap-2">
        <Link href={`/dashboard/editor?id=${profile.id}`} className="btn-secondary !py-2.5 !text-xs">
          {t('actions.edit')}
        </Link>
        <Link href={`/dashboard/preview?id=${profile.id}`} className="btn-secondary !py-2.5 !text-xs">
          {t('actions.preview')}
        </Link>
        <Link
          href={`/p/${profile.slug}`}
          target="_blank"
          className="btn-ghost !py-2.5 !text-xs"
        >
          /p/{profile.slug} ↗
        </Link>
      </div>
    </div>
  );
}
