import Link from 'next/link';
import { getDict } from '@/lib/i18n-server';
import { getDb } from '@/lib/db';
import { ResetForm } from '@/components/auth/ResetForm';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ token: string }>;
}

function tokenValid(token: string): boolean {
  try {
    const row = getDb()
      .prepare('SELECT expires_at, used FROM password_resets WHERE token = ?')
      .get(token) as { expires_at: string; used: number } | undefined;
    if (!row || row.used === 1) return false;
    return new Date(row.expires_at).getTime() > Date.now();
  } catch {
    return false;
  }
}

export default async function ResetPage({ params }: Props) {
  const { token } = await params;
  const { t } = await getDict();
  const valid = tokenValid(token);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-12">
      <div className="card w-full max-w-md p-7 text-center sm:p-8">
        <Link href="/" className="mx-auto mb-6 flex w-fit items-center gap-2.5 font-bold text-navy-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-navy-800 text-base font-black text-white">
            U
          </span>
          {t('brand.name')}
        </Link>

        {valid ? (
          <>
            <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
              {t('auth.resetTitle')}
            </h1>
            <div className="mt-5 text-left">
              <ResetForm token={token} />
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-500">
              ✕
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-navy-900">{t('auth.resetInvalid')}</h1>
            <Link href="/forgot" className="btn-secondary mt-6 inline-flex w-full">
              {t('auth.forgotCta')}
            </Link>
          </>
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
