'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KeyRound, Save, Trash2 } from 'lucide-react';
import { firstApiError, useT } from '@/lib/i18n-client';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';

interface Props {
  user: {
    id: string;
    name: string;
    email: string;
    role: 'creator' | 'agency';
    locale: 'en' | 'sv';
    agencyName: string;
    agencyDescription: string;
    agencyWebsite: string;
  };
}

export function AccountPanel({ user }: Props) {
  const t = useT();
  const toast = useToast();
  const router = useRouter();

  const [name, setName] = useState(user.name);
  const [locale, setLocale] = useState(user.locale);
  const [agencyName, setAgencyName] = useState(user.agencyName);
  const [agencyDescription, setAgencyDescription] = useState(user.agencyDescription);
  const [agencyWebsite, setAgencyWebsite] = useState(user.agencyWebsite);
  const [busy, setBusy] = useState(false);

  const [currentPw, setCurrentPw] = useState('');
  const [nextPw, setNextPw] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function save() {
    setBusy(true);
    setErrors({});
    try {
      const res = await fetch('/api/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          locale,
          ...(user.role === 'agency'
            ? {
                agencyName: agencyName || null,
                agencyDescription: agencyDescription || null,
                agencyWebsite: agencyWebsite || null,
              }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors || {});
        toast(firstApiError(data, t('error.generic')), 'error');
        return;
      }
      document.cookie = `locale=${locale}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
      toast(t('account.updated'));
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function changePassword() {
    setPwBusy(true);
    setErrors({});
    try {
      const res = await fetch('/api/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: { current: currentPw, next: nextPw } }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors || {});
        toast(firstApiError(data, t('error.generic')), 'error');
        return;
      }
      setCurrentPw('');
      setNextPw('');
      toast(t('account.passwordChanged'));
    } finally {
      setPwBusy(false);
    }
  }

  async function deleteAccount() {
    const typed = window.prompt(t('account.deletePrompt'));
    if (!typed) return;
    const res = await fetch('/api/account', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: typed }),
    });
    if (res.ok) {
      window.location.href = '/';
    } else {
      const data = await res.json();
      toast(firstApiError(data, t('error.generic')), 'error');
    }
  }

  return (
    <div className="space-y-5">
      {/* profile */}
      <section className="card p-6">
        <h2 className="text-lg font-extrabold text-navy-900">{t('account.profile')}</h2>
        <div className="mt-4 space-y-4">
          <Field label={t('auth.name')} error={errors.name}>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label={t('auth.email')} hint={t('account.emailNote')}>
            <Input value={user.email} disabled className="bg-surface-deep" />
          </Field>
          <Field label={t('account.language')}>
            <Select value={locale} onChange={(e) => setLocale(e.target.value as 'en' | 'sv')}>
              <option value="en">English</option>
              <option value="sv">Svenska</option>
            </Select>
          </Field>
        </div>
        <div className="mt-5 flex justify-end">
          <button type="button" className="btn-primary" onClick={save} disabled={busy}>
            <Save className="h-4 w-4" />
            {busy ? t('actions.saving') : t('actions.save')}
          </button>
        </div>
      </section>

      {/* agency info */}
      {user.role === 'agency' && (
        <section className="card p-6">
          <h2 className="text-lg font-extrabold text-navy-900">{t('account.agencySection')}</h2>
          <p className="mt-0.5 text-sm text-slate-500">{t('agency.sub')}</p>
          <div className="mt-4 space-y-4">
            <Field label={t('auth.agencyName')} error={errors.agencyName}>
              <Input value={agencyName} onChange={(e) => setAgencyName(e.target.value)} />
            </Field>
            <Field label={t('account.agencyDescription')} error={errors.agencyDescription}>
              <Textarea
                value={agencyDescription}
                onChange={(e) => setAgencyDescription(e.target.value)}
                className="!min-h-[90px]"
              />
            </Field>
            <Field label={t('account.agencyWebsite')} error={errors.agencyWebsite}>
              <Input
                value={agencyWebsite}
                onChange={(e) => setAgencyWebsite(e.target.value)}
                placeholder="https://…"
              />
            </Field>
          </div>
          <div className="mt-5 flex justify-end">
            <button type="button" className="btn-primary" onClick={save} disabled={busy}>
              <Save className="h-4 w-4" />
              {busy ? t('actions.saving') : t('actions.save')}
            </button>
          </div>
        </section>
      )}

      {/* password */}
      <section className="card p-6">
        <h2 className="text-lg font-extrabold text-navy-900">{t('account.password')}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label={t('account.currentPassword')} error={errors['password.current']}>
            <Input
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              autoComplete="current-password"
            />
          </Field>
          <Field label={t('account.newPassword')} error={errors['password.next']}>
            <Input
              type="password"
              value={nextPw}
              onChange={(e) => setNextPw(e.target.value)}
              autoComplete="new-password"
            />
          </Field>
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            className="btn-secondary"
            onClick={changePassword}
            disabled={pwBusy || !currentPw || nextPw.length < 8}
          >
            <KeyRound className="h-4 w-4" />
            {pwBusy ? t('actions.saving') : t('account.password')}
          </button>
        </div>
      </section>

      {/* danger */}
      <section className="rounded-2xl border border-red-200 bg-white p-6">
        <h2 className="text-lg font-extrabold text-red-600">{t('account.danger')}</h2>
        <p className="mt-1 text-sm text-slate-500">{t('account.dangerDesc')}</p>
        <button type="button" className="btn-danger mt-4" onClick={deleteAccount}>
          <Trash2 className="h-4 w-4" /> {t('account.deleteCta')}
        </button>
      </section>
    </div>
  );
}
