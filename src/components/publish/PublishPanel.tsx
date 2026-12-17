'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Check,
  CircleDollarSign,
  Copy,
  Eye,
  Globe,
  Rocket,
  ShieldCheck,
  Undo2,
} from 'lucide-react';
import { useT } from '@/lib/i18n-client';
import type { CompletenessCheckKey, ProfileDetail } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

interface Props {
  initial: ProfileDetail;
  mode: 'demo' | 'stripe';
  checks: Record<CompletenessCheckKey, boolean>;
  score: number;
}

export function PublishPanel({ initial, mode, checks, score }: Props) {
  const t = useT();
  const toast = useToast();
  const router = useRouter();
  const [detail, setDetail] = useState(initial);
  const [busy, setBusy] = useState<'pay' | 'publish' | 'unpublish' | null>(null);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');

  const p = detail.profile;
  const isPublished = p.status === 'published';
  const paid = detail.hasPayment;
  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/p/${p.slug}` : `/p/${p.slug}`;

  // Handle Stripe redirect back (?checkout=success|cancelled)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get('checkout');
    if (c === 'success') {
      setNotice(t('publish.checkoutSuccess'));
      // Stripe webhook may lag a moment — verify entitlement from the server
      fetch(`/api/profiles/${p.id}`)
        .then((r) => r.json())
        .then((d) => setDetail(d))
        .catch(() => {});
      window.history.replaceState({}, '', window.location.pathname);
    } else if (c === 'cancelled') {
      setNotice(t('publish.checkoutCancelled'));
      window.history.replaceState({}, '', window.location.pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function startCheckoutAndPublish() {
    setBusy('pay');
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId: p.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error === 'paymentRequired' ? t('error.paymentRequired') : t('error.generic'), 'error');
        return;
      }
      if (data.mode === 'stripe' && data.url) {
        window.location.href = data.url;
        return;
      }
      // demo mode → payment recorded, now publish
      setBusy('publish');
      const pub = await fetch(`/api/profiles/${p.id}/publish`, { method: 'POST' });
      if (pub.ok) {
        const d = await pub.json();
        setDetail((x) => ({ ...x, profile: d.profile, hasPayment: true }));
        toast(t('publish.published'));
        router.refresh();
      } else if (pub.status === 402) {
        toast(t('error.paymentRequired'), 'error');
      } else {
        toast(t('error.generic'), 'error');
      }
    } catch {
      toast(t('error.generic'), 'error');
    } finally {
      setBusy(null);
    }
  }

  async function publish() {
    setBusy('publish');
    try {
      const res = await fetch(`/api/profiles/${p.id}/publish`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setDetail((x) => ({ ...x, profile: data.profile }));
        toast(t('publish.published'));
        router.refresh();
      } else if (res.status === 402) {
        toast(t('error.paymentRequired'), 'error');
      } else {
        toast(t('error.generic'), 'error');
      }
    } finally {
      setBusy(null);
    }
  }

  async function unpublish() {
    setBusy('unpublish');
    try {
      const res = await fetch(`/api/profiles/${p.id}/publish`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        setDetail((x) => ({ ...x, profile: data.profile }));
        toast(t('publish.unpublished'));
        router.refresh();
      }
    } finally {
      setBusy(null);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast(t('error.generic'), 'error');
    }
  }

  const checkList: Array<[CompletenessCheckKey, string]> = [
    ['photo', t('dash.stepProfile')],
    ['intro', t('dash.stepProfile')],
    ['bio', t('dash.stepProfile')],
    ['media', t('dash.stepMedia')],
    ['offerings', t('dash.stepOfferings')],
    ['contact', t('profile.contactEmail')],
    ['languages', t('profile.languages')],
    ['niches', t('profile.niches')],
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="space-y-5">
        {/* status */}
        <div
          className={cn(
            'rounded-2xl border p-6 shadow-card',
            isPublished ? 'border-brand-200 bg-white' : 'border-line bg-white',
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t('agency.colStatus')}
              </p>
              <p className="mt-1 flex items-center gap-2 text-xl font-extrabold text-navy-900">
                {isPublished ? t('publish.published') : t('publish.unpublished')}
                <span
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase',
                    isPublished ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-600',
                  )}
                >
                  {isPublished ? 'LIVE' : 'OFF'}
                </span>
              </p>
            </div>
            <Link href={`/dashboard/preview?id=${p.id}`} className="btn-secondary !py-2 !text-xs">
              <Eye className="h-3.5 w-3.5" /> {t('actions.preview')}
            </Link>
          </div>

          {isPublished && (
            <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                {t('publish.linkTitle')}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-lg bg-white px-3 py-2.5 text-sm font-semibold text-navy-900 ring-1 ring-brand-100">
                  {shareUrl}
                </code>
                <button type="button" className="btn-primary !py-2.5" onClick={copyLink}>
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? t('actions.copied') : t('publish.copyLink')}
                </button>
                <a
                  href={`/p/${p.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary !py-2.5"
                >
                  <Globe className="h-4 w-4" />
                </a>
              </div>
              <div className="mt-3">
                <button type="button" className="btn-danger !py-2 !text-xs" onClick={unpublish} disabled={busy !== null}>
                  <Undo2 className="h-3.5 w-3.5" />
                  {busy === 'unpublish' ? t('actions.saving') : t('publish.unpublishCta')}
                </button>
              </div>
            </div>
          )}

          {notice && (
            <p className="mt-4 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
              {notice}
            </p>
          )}
        </div>

        {/* checklist */}
        <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-navy-900">{t('publish.checklist')}</h2>
            <span className="text-sm font-bold text-slate-500">{score}%</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-deep">
            <div
              className={cn('h-full rounded-full', score >= 75 ? 'bg-brand-600' : 'bg-amber-400')}
              style={{ width: `${score}%` }}
            />
          </div>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {checkList.map(([key, label]) => (
              <li key={key} className="flex items-center gap-2 text-sm">
                <span
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded-full',
                    checks[key] ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-400',
                  )}
                >
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                <span className={checks[key] ? 'text-navy-800' : 'text-slate-400'}>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* payment */}
      <div className="lg:sticky lg:top-20 lg:h-fit">
        <div className="overflow-hidden rounded-2xl border border-navy-800 bg-navy-900 text-white shadow-lift">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <span
                className={cn(
                  'rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest',
                  mode === 'demo' ? 'bg-amber-500 text-navy-950' : 'bg-white/15 text-sky-accent',
                )}
              >
                {mode === 'demo' ? t('publish.testBadge') : t('publish.stripeBadge')}
              </span>
              {paid && (
                <span className="rounded-full bg-brand-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                  PAID
                </span>
              )}
            </div>

            <div className="mt-5 flex items-end gap-2">
              <span className="text-4xl font-extrabold tracking-tight">
                {t('publish.unlockPrice')}
              </span>
              <span className="pb-1.5 text-xs text-slate-400">{t('publish.unlockLabel')}</span>
            </div>

            <ul className="mt-5 space-y-2 text-sm text-slate-300">
              {[t('pricing.inc1'), t('pricing.inc2'), t('pricing.inc4')].map((x) => (
                <li key={x} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-sky-accent" strokeWidth={3} />
                  {x}
                </li>
              ))}
            </ul>

            {mode === 'demo' && !paid && (
              <p className="mt-5 rounded-xl border border-white/15 bg-white/5 p-3.5 text-xs leading-relaxed text-slate-400">
                {t('publish.testNote')}
              </p>
            )}

            <div className="mt-5">
              {!paid ? (
                <button
                  type="button"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-navy-900 transition hover:bg-slate-100 disabled:opacity-60"
                  onClick={startCheckoutAndPublish}
                  disabled={busy !== null}
                >
                  <CircleDollarSign className="h-4 w-4" />
                  {busy
                    ? t('checkout.processing')
                    : mode === 'demo'
                      ? t('publish.testCta')
                      : t('publish.payCta')}
                </button>
              ) : !isPublished ? (
                <>
                  <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-brand-300">
                    <ShieldCheck className="h-3.5 w-3.5" /> {t('publish.paidReady')}
                  </p>
                  <button
                    type="button"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-brand-400 disabled:opacity-60"
                    onClick={publish}
                    disabled={busy !== null}
                  >
                    <Rocket className="h-4 w-4" />
                    {busy === 'publish' ? t('actions.saving') : t('actions.publish')}
                  </button>
                </>
              ) : (
                <p className="text-center text-sm font-semibold text-slate-300">
                  {t('publish.published')}
                </p>
              )}
            </div>

            {!paid && score < 75 && (
              <p className="mt-3 text-center text-[11px] text-amber-300/90">
                {t('publish.incompleteWarn')}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
