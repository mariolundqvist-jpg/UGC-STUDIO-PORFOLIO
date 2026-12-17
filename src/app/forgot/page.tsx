'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Copy, KeyRound, MailCheck } from 'lucide-react';
import { firstApiError, useT } from '@/lib/i18n-client';
import { Field, Input } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';

export default function ForgotPasswordPage() {
  const t = useT();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState('');
  const [noAccount, setNoAccount] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const res = await fetch('/api/auth/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors || {});
        toast(firstApiError(data, t('error.generic')), 'error');
        return;
      }
      if (data.resetUrl) setLink(`${window.location.origin}${data.resetUrl}`);
      else setNoAccount(true);
    } catch {
      toast(t('error.generic'), 'error');
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-12">
      <div className="card w-full max-w-md p-7 sm:p-8">
        <Link href="/" className="mb-6 flex items-center gap-2.5 font-bold text-navy-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-navy-800 text-base font-black text-white">
            U
          </span>
          {t('brand.name')}
        </Link>

        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <KeyRound className="h-5 w-5" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-navy-900">
          {t('auth.forgotTitle')}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{t('auth.forgotSub')}</p>

        {link ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
              <MailCheck className="mt-0.5 h-4 w-4 shrink-0" />
              {t('auth.resetLinkReady')}
            </div>
            <div className="flex gap-2">
              <input
                readOnly
                value={link}
                className="input flex-1 font-mono text-xs"
                onFocus={(e) => e.target.select()}
              />
              <button type="button" className="btn-primary" onClick={copy}>
                <Copy className="h-4 w-4" />
                {copied ? t('actions.copied') : t('actions.copy')}
              </button>
            </div>
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
              {t('auth.noEmailNote')}
            </p>
            <a href={link} className="btn-secondary w-full">
              {t('actions.open')}
            </a>
          </div>
        ) : noAccount ? (
          <div className="mt-6 rounded-xl border border-line bg-surface px-4 py-3.5 text-sm text-slate-600">
            {t('auth.noEmailNote')}
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <Field label={t('auth.email')} error={errors.email} required>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@brand.com"
                autoFocus
                invalid={Boolean(errors.email)}
              />
            </Field>
            <button type="submit" className="btn-primary w-full !py-3" disabled={busy}>
              {busy ? t('actions.loading') : t('auth.forgotCta')}
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-sm text-slate-500">
          <Link href="/login" className="font-semibold text-brand-600 hover:underline">
            ← {t('auth.backToLogin')}
          </Link>
        </p>
      </div>
    </div>
  );
}
