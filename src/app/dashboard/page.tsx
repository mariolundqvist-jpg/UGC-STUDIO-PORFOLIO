import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, Eye, Inbox, Sparkles } from 'lucide-react';
import { getSessionUser } from '@/lib/auth';
import { getDict } from '@/lib/i18n-server';
import { getProfileDetail, listProfilesForUser } from '@/lib/repo/profiles';
import { completeness, displayStatus, statusColor } from '@/lib/utils';
import { NewPortfolioButton } from '@/components/dashboard/NewPortfolioButton';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  const { t } = await getDict();
  const profiles = listProfilesForUser(user);

  const cards = profiles.map((profile) => {
    const detail = getProfileDetail(profile.id)!;
    const comp = completeness(detail.profile, detail.media, detail.offerings);
    const status = displayStatus(detail.profile, comp);
    const unread = detail.messages.filter((m) => !m.isRead).length;
    return { profile, detail, comp, status, unread };
  });


  return (
    <div className="space-y-8">
      {/* greeting */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            {t('dash.greeting').replace('{name}', user.name.split(' ')[0])}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t('dash.sub')}</p>
        </div>
        <div className="flex gap-2">
          {user.role === 'agency' && (
            <Link href="/dashboard/agency" className="btn-secondary">
              {t('dash.manageAgency')}
            </Link>
          )}
          {(user.role === 'agency' || profiles.length === 0) && (
            <NewPortfolioButton />
          )}
        </div>
      </div>

      {/* portfolios */}
      <section>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
          {t('dash.myPortfolio')}
        </h2>

        {cards.length === 0 ? (
          <div className="card mt-4 p-10 text-center">
            <p className="text-sm text-slate-500">{t('dash.noPortfolio')}</p>
            <div className="mt-4 flex justify-center">
              <NewPortfolioButton />
            </div>
          </div>
        ) : (
          <div className="mt-4 grid gap-5">
            {cards.map(({ profile, detail, comp, status, unread }) => {
              const firstIncomplete = (
                [
                  ['photo', t('dash.stepProfile')],
                  ['media', t('dash.stepMedia')],
                  ['bio', t('dash.stepProfile')],
                  ['offerings', t('dash.stepOfferings')],
                ] as const
              ).find(([key]) => !comp.checks[key as keyof typeof comp.checks]);

              return (
                <div key={profile.id} className="card p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-lg font-extrabold text-navy-900">
                          {profile.displayName}
                        </h3>
                        <span
                          className={cn(
                            'rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide',
                            statusColor(status),
                          )}
                        >
                          {t(`status.${status}` as 'status.published')}
                        </span>
                        {profile.status === 'published' && (
                          <Link
                            href={`/p/${profile.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                          >
                            /p/{profile.slug} <ArrowRight className="h-3 w-3" />
                          </Link>
                        )}
                      </div>
                      {profile.headline && (
                        <p className="mt-0.5 truncate text-sm text-slate-500">{profile.headline}</p>
                      )}

                      {/* completeness */}
                      <div className="mt-3 flex items-center gap-3">
                        <div className="h-2 w-40 overflow-hidden rounded-full bg-surface-deep">
                          <div
                            className={cn(
                              'h-full rounded-full transition-all',
                              comp.score >= 75 ? 'bg-brand-600' : 'bg-amber-400',
                            )}
                            style={{ width: `${comp.score}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-500">
                          {t('dash.completeness')} {comp.score}%
                        </span>
                      </div>
                      {status === 'incomplete' && firstIncomplete && (
                        <p className="mt-2 text-xs font-medium text-amber-700">
                          → {t('dash.quickStart')}: {firstIncomplete[1]}
                        </p>
                      )}
                    </div>

                    {/* stats */}
                    <div className="flex gap-5 text-center">
                      <div>
                        <p className="text-xl font-extrabold text-navy-900">{profile.viewCount}</p>
                        <p className="text-[11px] font-medium text-slate-400">{t('dash.views')}</p>
                      </div>
                      <div>
                        <p className="text-xl font-extrabold text-navy-900">
                          {unread > 0 ? (
                            <span className="text-brand-600">{unread}</span>
                          ) : (
                            detail.messages.length
                          )}
                        </p>
                        <p className="text-[11px] font-medium text-slate-400">
                          {t('dash.messages')}
                        </p>
                      </div>
                      <div>
                        <p className="text-xl font-extrabold text-navy-900">
                          {detail.media.filter((m) => m.isPublic).length}
                        </p>
                        <p className="text-[11px] font-medium text-slate-400">{t('pf.work')}</p>
                      </div>
                    </div>
                  </div>

                  {/* actions */}
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                    <Link href={`/dashboard/editor?id=${profile.id}`} className="btn-primary !py-2 !text-xs">
                      <Sparkles className="h-3.5 w-3.5" />
                      {t('actions.edit')}
                    </Link>
                    <Link href={`/dashboard/preview?id=${profile.id}`} className="btn-secondary !py-2 !text-xs">
                      <Eye className="h-3.5 w-3.5" />
                      {t('actions.preview')}
                    </Link>
                    <Link href={`/dashboard/publish?id=${profile.id}`} className="btn-secondary !py-2 !text-xs">
                      {t('actions.publish')}
                    </Link>
                    <Link
                      href={`/dashboard/editor?id=${profile.id}#contact`}
                      className="btn-ghost !py-2 !text-xs"
                    >
                      <Inbox className="h-3.5 w-3.5" />
                      {t('tab.contact')}
                      {unread > 0 && (
                        <span className="ml-1 rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {unread}
                        </span>
                      )}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* agency card */}
      {user.role === 'agency' && (
        <section className="overflow-hidden rounded-2xl bg-navy-900 p-6 text-white shadow-lift">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold">{user.agencyName}</h2>
              <p className="mt-1 text-sm text-slate-300">{t('agency.sub')}</p>
              <p className="mt-2 text-xs text-slate-400">{t('agency.rosterHint')}</p>
            </div>
            <div className="flex gap-2">
              <Link
                href="/dashboard/agency"
                className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-navy-900 hover:bg-slate-100"
              >
                {t('dash.manageAgency')}
              </Link>
              <Link
                href={`/agency/${user.agencySlug}`}
                target="_blank"
                className="rounded-xl border border-white/25 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10"
              >
                {t('dash.viewRoster')}
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
