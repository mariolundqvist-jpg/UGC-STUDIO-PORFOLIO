'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { useT } from '@/lib/i18n-client';
import { Field, Input, Textarea } from '@/components/ui/Field';

export function ContactForm({ profileId }: { profileId: string }) {
  const t = useT();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('sending');
    setErrors({});
    try {
      const res = await fetch(`/api/profiles/${profileId}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus('sent');
        return;
      }
      if (data.errors) setErrors(data.errors);
      setStatus('error');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <div className="rounded-2xl border border-white/20 bg-white/10 p-8 text-center">
        <p className="text-lg font-bold text-white">{t('pf.sent')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      {status === 'error' && !Object.keys(errors).length && (
        <div className="rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm font-medium text-red-100">
          {t('pf.errorSend')}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('pf.contactName')} error={errors.name}>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="!border-white/20 !bg-white/10 !text-white placeholder:!text-slate-400 focus:!border-sky-accent focus:!ring-sky-accent/30"
            placeholder="Jane Doe"
          />
        </Field>
        <Field label={t('pf.contactEmailLabel')} error={errors.email}>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="!border-white/20 !bg-white/10 !text-white placeholder:!text-slate-400 focus:!border-sky-accent focus:!ring-sky-accent/30"
            placeholder="jane@brand.com"
          />
        </Field>
      </div>
      <Field label={t('pf.contactMessage')} error={errors.message}>
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          minLength={10}
          className="!min-h-[130px] !border-white/20 !bg-white/10 !text-white placeholder:!text-slate-400 focus:!border-sky-accent focus:!ring-sky-accent/30"
          placeholder="Hi! We'd love to work with you on…"
        />
      </Field>
      <button
        type="submit"
        disabled={status === 'sending'}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-navy-900 transition hover:bg-slate-100 disabled:opacity-60 sm:justify-self-start"
      >
        {status === 'sending' ? t('pf.sending') : t('pf.send')}
        <Send className="h-4 w-4" />
      </button>
    </form>
  );
}
