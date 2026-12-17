'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useT } from '@/lib/i18n-client';

export function InviteAccept({ token, onAccepted }: { token: string; onAccepted?: () => void }) {
  const t = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function accept() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/invites/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (res.ok) {
        onAccepted?.();
        router.push('/dashboard');
        router.refresh();
        return;
      }
      setError(
        data.error === 'emailMismatch'
          ? `${t('agency.inviteInvalid')}`
          : t('agency.inviteInvalid'),
      );
    } catch {
      setError(t('error.generic'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={accept} className="btn-primary w-full !py-3" disabled={busy}>
        <CheckCircle2 className="h-4 w-4" />
        {busy ? t('actions.loading') : t('agency.inviteAccept')}
      </button>
      {error && (
        <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
