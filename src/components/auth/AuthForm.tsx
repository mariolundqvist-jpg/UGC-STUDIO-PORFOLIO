'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, Building2, User } from 'lucide-react';
import { useT } from '@/lib/i18n-client';
import { Field, Input } from '@/components/ui/Field';
import { cn } from '@/lib/utils';

interface Props {
  mode: 'login' | 'signup';
  inviteToken?: string;
  demo?: { creator: boolean; agency: boolean };
}

export function AuthForm({ mode, inviteToken, demo }: Props) {
  const t = useT();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'creator' | 'agency'>('creator');
  const [agencyName, setAgencyName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setFormError('');
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          mode === 'login'
            ? { email, password }
            : { email, password, name, role, agencyName: role === 'agency' ? agencyName : undefined },
        ),
      });
      const data = await res.json();
      if (res.ok) {
        router.push('/dashboard');
        router.refresh();
        return;
      }
      if (data.errors) setErrors(data.errors);
      else if (data.error === 'emailTaken') setFormError(t('auth.emailTaken'));
      else if (data.error === 'invalidCredentials') setFormError(t('auth.invalid'));
      else setFormError(t('error.generic'));
    } catch {
      setFormError(t('error.generic'));
    } finally {
      setBusy(false);
    }
  }

  async function demoLogin(which: 'creator' | 'agency') {
    setBusy(true);
    setFormError('');
    const creds =
      which === 'creator'
        ? { email: 'demo@ugcstudio.app', password: 'demo1234' }
        : { email: 'agency@ugcstudio.app', password: 'demo1234' };
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(creds),
      });
      if (res.ok) {
        router.push('/dashboard');
        router.refresh();
      } else {
        setFormError(t('auth.invalid'));
        setBusy(false);
      }
    } catch {
      setFormError(t('error.generic'));
      setBusy(false);
    }
  }

  const isLogin = mode === 'login';

  return (
    <div className="card w-full max-w-md p-7 sm:p-8">
      <Link href="/" className="mb-6 flex items-center gap-2.5 font-bold text-navy-900">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-navy-800 text-base font-black text-white">
          U
        </span>
        {t('brand.name')}
      </Link>

      <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
        {isLogin ? t('auth.loginTitle') : t('auth.signupTitle')}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        {isLogin ? t('auth.loginSub') : t('auth.signupSub')}
      </p>

      {formError && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {formError}
        </div>
      )}

      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        {!isLogin && (
          <Field label={t('auth.name')} error={errors.name} required>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alva Lindqvist"
              autoComplete="name"
              invalid={Boolean(errors.name)}
            />
          </Field>
        )}

        {!isLogin && (
          <div>
            <span className="label">{t('auth.accountType')}</span>
            <div className="grid grid-cols-2 gap-2">
              {(['creator', 'agency'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={cn(
                    'rounded-xl border px-3 py-3 text-left transition',
                    role === r
                      ? 'border-brand-500 bg-brand-50 shadow-glow'
                      : 'border-line bg-white hover:border-brand-200',
                  )}
                >
                  <span className="flex items-center gap-1.5 text-sm font-bold text-navy-900">
                    {r === 'creator' ? <User className="h-4 w-4" /> : <Building2 className="h-4 w-4" />}
                    {r === 'creator' ? t('auth.creatorLabel') : t('auth.agencyLabel')}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    {r === 'creator' ? t('auth.creatorDesc') : t('auth.agencyDesc')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {!isLogin && role === 'agency' && (
          <Field label={t('auth.agencyName')} error={errors.agencyName}>
            <Input
              value={agencyName}
              onChange={(e) => setAgencyName(e.target.value)}
              placeholder="Nordic UGC Studio"
              invalid={Boolean(errors.agencyName)}
            />
          </Field>
        )}

        <Field label={t('auth.email')} error={errors.email} required>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@brand.com"
            autoComplete="email"
            invalid={Boolean(errors.email)}
          />
        </Field>

        <Field label={t('auth.password')} error={errors.password} required>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            invalid={Boolean(errors.password)}
            minLength={isLogin ? 1 : 8}
          />
        </Field>

        {isLogin && (
          <div className="-mt-2 text-right">
            <Link href="/forgot" className="text-xs font-semibold text-brand-600 hover:underline">
              {t('auth.forgot')}
            </Link>
          </div>
        )}

        <button type="submit" className="btn-primary w-full !py-3" disabled={busy}>
          {busy ? t('actions.loading') : isLogin ? t('auth.submitLogin') : t('auth.submitSignup')}
          {!busy && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        {isLogin ? t('auth.noAccount') : t('auth.haveAccount')}{' '}
        <Link
          href={isLogin ? (inviteToken ? `/signup?invite=${inviteToken}` : '/signup') : '/login'}
          className="font-semibold text-brand-600 hover:underline"
        >
          {isLogin ? t('nav.signup') : t('nav.login')}
        </Link>
      </p>

      {isLogin && demo && (demo.creator || demo.agency) && (
        <div className="mt-6 rounded-xl border border-dashed border-brand-300 bg-brand-50/60 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-brand-700">
            {t('auth.demoTitle')}
          </p>
          <p className="mt-1 text-xs text-slate-600">{t('auth.demoHint')}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {demo.creator && (
              <button type="button" className="btn-secondary !py-2 !text-xs" onClick={() => demoLogin('creator')}>
                {t('auth.demoCreator')}
              </button>
            )}
            {demo.agency && (
              <button type="button" className="btn-secondary !py-2 !text-xs" onClick={() => demoLogin('agency')}>
                {t('auth.demoAgency')}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
