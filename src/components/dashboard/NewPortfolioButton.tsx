'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useT } from '@/lib/i18n-client';
import { useToast } from '@/components/ui/Toast';

export function NewPortfolioButton({ className }: { className?: string }) {
  const t = useT();
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function create() {
    setBusy(true);
    try {
      const res = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (res.ok && data.profile) {
        router.push(`/dashboard/editor?id=${data.profile.id}`);
      } else {
        toast(t('error.generic'), 'error');
        setBusy(false);
      }
    } catch {
      toast(t('error.generic'), 'error');
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={create} disabled={busy} className={className ?? 'btn-primary'}>
      <Plus className="h-4 w-4" />
      {busy ? t('actions.loading') : t('dash.newPortfolio')}
    </button>
  );
}
