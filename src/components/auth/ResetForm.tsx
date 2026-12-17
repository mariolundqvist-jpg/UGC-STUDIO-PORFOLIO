'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { firstApiError, useT } from '@/lib/i18n-client';
import { Field, Input } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';

export function ResetForm({ token }: { token: string }) {
  const t = useT();
  const toast = useToast();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    if (password.length < 8) {
      setErrors({ password: t('error.passwordShort') });
      return;
    }
    if (password !== confirm) {
      setErrors({ confirm: t('error.passwordShort') });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auth/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setDone(true);
        toast(t('auth.resetDone'));
        setTimeout(() => router.push('/login'), 1400);
        return;
      }
      if (data.error === 'invalidToken') setErrors({ _: t('auth.resetInvalid') });
      else setErrors(data.errors || {});
    } catch {
      toast(t('error.generic'), 'error');
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-5 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-brand-600" />
        <p className="mt-2 text-sm font-bold text-brand-800">{t('auth.resetDone')}</p>
        <Link href="/login" className="btn-primary mt-4 inline-flex">
            {t('auth.submitLogin')}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {errors._ && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {errors._}
        </div>
      )}
      <Field label={t('account.newPassword')} error={errors.password} required>
        <Input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          autoFocus
          invalid={Boolean(errors.password)}
        />
      </Field>
      <Field label={t('auth.confirmPassword')} error={errors.confirm} hint={t('error.passwordShort')} required>
        <Input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
          invalid={Boolean(errors.confirm)}
        />
      </Field>
      <button type="submit" className="btn-primary w-full !py-3" disabled={busy}>
        {busy ? t('actions.loading') : t('auth.resetCta')}
      </button>
    </form>
  );
}
