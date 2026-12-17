'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Copy,
  Mail,
  Pencil,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { firstApiError, useT } from '@/lib/i18n-client';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { cn, statusColor } from '@/lib/utils';

interface CreatorRow {
  id: string;
  slug: string;
  displayName: string;
  headline: string;
  location: string;
  status: string;
  display: 'published' | 'draft' | 'incomplete';
  score: number;
  languages: string[];
  niches: string[];
  mediaCount: number;
  videoCount: number;
  imageCount: number;
  ownerEmail: string | null;
  featuredOnRoster: boolean;
  updatedAt: string;
  pendingInvite: string | null;
}

interface InviteRow {
  id: string;
  email: string;
  token: string;
  status: string;
  profileId: string | null;
  createdAt: string;
}

interface Props {
  agency: { name: string; slug: string; description: string; website: string; logo: string };
}

export function AgencyPanel({ agency }: Props) {
  const t = useT();
  const toast = useToast();
  const router = useRouter();

  const [creators, setCreators] = useState<CreatorRow[] | null>(null);
  const [invites, setInvites] = useState<InviteRow[]>([]);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ q: '', language: '', niche: '', location: '', type: '' });
  const [modal, setModal] = useState<'invite' | 'new' | 'settings' | null>(null);

  const load = useCallback(async (f: typeof filters) => {
    try {
      const params = new URLSearchParams();
      Object.entries(f).forEach(([k, v]) => v && params.set(k, v));
      const res = await fetch(`/api/agency/creators?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      setCreators(data.creators);
      setTotal(data.total);
    } catch {
      toast(t('error.generic'), 'error');
    }
  }, [t, toast]);

  useEffect(() => {
    const timer = setTimeout(() => load(filters), 250);
    return () => clearTimeout(timer);
  }, [filters, load]);

  useEffect(() => {
    fetch('/api/agency/invites')
      .then((r) => r.json())
      .then((d) => setInvites(d.invites ?? []))
      .catch(() => {});
  }, []);

  // filter options from loaded data
  const options = {
    languages: [...new Set((creators ?? []).flatMap((c) => c.languages))].sort(),
    niches: [...new Set((creators ?? []).flatMap((c) => c.niches))].sort(),
    locations: [...new Set((creators ?? []).map((c) => c.location).filter(Boolean))].sort(),
  };

  async function toggleRoster(c: CreatorRow) {
    const next = !c.featuredOnRoster;
    setCreators((list) =>
      list ? list.map((x) => (x.id === c.id ? { ...x, featuredOnRoster: next } : x)) : list,
    );
    const res = await fetch('/api/agency/roster', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId: c.id, featured: next }),
    });
    if (!res.ok) {
      setCreators((list) =>
        list ? list.map((x) => (x.id === c.id ? { ...x, featuredOnRoster: !next } : x)) : list,
      );
      toast(t('error.generic'), 'error');
    }
  }

  async function removeCreator(c: CreatorRow) {
    if (!window.confirm(`${t('actions.delete')} — ${c.displayName}?`)) return;
    const res = await fetch(`/api/profiles/${c.id}`, { method: 'DELETE' });
    if (res.ok) {
      toast(t('settings.deleted'));
      load(filters);
    } else {
      toast(t('error.generic'), 'error');
    }
  }

  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="space-y-5">
      {/* toolbar */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value })}
              placeholder={t('agency.searchPlaceholder')}
              className="!pl-9"
            />
          </div>
          <button type="button" className="btn-primary !py-2.5" onClick={() => setModal('new')}>
            <Plus className="h-4 w-4" /> {t('agency.newCreator')}
          </button>
          <button type="button" className="btn-secondary !py-2.5" onClick={() => setModal('invite')}>
            <UserPlus className="h-4 w-4" /> {t('agency.invite')}
          </button>
          <button
            type="button"
            className="btn-secondary !py-2.5"
            onClick={() => setModal('settings')}
          >
            <Settings className="h-4 w-4" /> {t('agency.settings')}
          </button>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            value={filters.language}
            onChange={(e) => setFilters({ ...filters, language: e.target.value })}
          >
            <option value="">{t('agency.filterLanguage')}: {t('agency.all')}</option>
            {options.languages.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </Select>
          <Select value={filters.niche} onChange={(e) => setFilters({ ...filters, niche: e.target.value })}>
            <option value="">{t('agency.filterNiche')}: {t('agency.all')}</option>
            {options.niches.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
          <Select
            value={filters.location}
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          >
            <option value="">{t('agency.filterLocation')}: {t('agency.all')}</option>
            {options.locations.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </Select>
          <Select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
            <option value="">{t('agency.filterType')}: {t('agency.all')}</option>
            <option value="video">{t('media.kindVideo')}</option>
            <option value="image">{t('media.kindImage')}</option>
          </Select>
        </div>
        {hasFilters && (
          <button
            type="button"
            className="btn-ghost mt-2 !py-1.5 !text-xs"
            onClick={() => setFilters({ q: '', language: '', niche: '', location: '', type: '' })}
          >
            <X className="h-3.5 w-3.5" /> {t('agency.clearFilters')}
          </button>
        )}
      </div>

      {/* roster hint */}
      <div className="flex items-center gap-2 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-xs font-medium text-brand-800">
        <Star className="h-4 w-4 shrink-0" />
        {t('agency.rosterHint')}
        {invites.filter((i) => i.status === 'pending').length > 0 && (
          <span className="ml-auto rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
            {invites.filter((i) => i.status === 'pending').length} {t('agency.invitePending')}
          </span>
        )}
      </div>

      {/* list */}
      {creators === null ? (
        <div className="card p-8 text-center text-sm text-slate-500">{t('actions.loading')}</div>
      ) : creators.length === 0 ? (
        <div className="card p-10 text-center">
          <Users className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-sm text-slate-500">
            {hasFilters ? t('agency.noResults') : t('agency.empty')}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {creators.map((c) => (
            <div key={c.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-sm font-black text-white">
                    {c.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-navy-900">{c.displayName}</h3>
                      <span
                        className={cn(
                          'rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase',
                          statusColor(c.display),
                        )}
                      >
                        {t(`status.${c.display}` as 'status.published')}
                      </span>
                      {c.ownerEmail ? (
                        <span className="text-[11px] text-slate-400">👤 {c.ownerEmail}</span>
                      ) : c.pendingInvite ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                          ✉ {t('agency.invitePending')}: {c.pendingInvite}
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                          {t('agency.unclaimed')}
                        </span>
                      )}
                    </div>
                    {c.headline && (
                      <p className="mt-0.5 truncate text-sm text-slate-500">{c.headline}</p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {c.location && (
                        <span className="rounded-full bg-surface-deep px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                          📍 {c.location}
                        </span>
                      )}
                      {c.languages.map((l) => (
                        <span key={l} className="chip !py-0.5 !text-[10px]">
                          {l}
                        </span>
                      ))}
                      {c.niches.slice(0, 3).map((n) => (
                        <span key={n} className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-right">
                    <p className="text-lg font-extrabold text-navy-900">{c.score}%</p>
                    <p className="text-[10px] font-medium uppercase text-slate-400">
                      {c.videoCount}▶ {c.imageCount}▣
                    </p>
                  </div>

                  <label
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-navy-800 transition hover:border-brand-300"
                    title={t('agency.rosterHint')}
                  >
                    <input
                      type="checkbox"
                      checked={c.featuredOnRoster}
                      onChange={() => toggleRoster(c)}
                      className="h-4 w-4 accent-brand-600"
                    />
                    <Star
                      className={cn('h-3.5 w-3.5', c.featuredOnRoster ? 'fill-amber-400 text-amber-400' : 'text-slate-400')}
                    />
                    {t('agency.featured')}
                  </label>

                  <Link
                    href={`/dashboard/editor?id=${c.id}`}
                    className="btn-primary !px-3 !py-2 !text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" /> {t('actions.edit')}
                  </Link>
                  <button
                    type="button"
                    className="btn-ghost !px-2.5 !py-2 text-red-500 hover:!bg-red-50"
                    onClick={() => removeCreator(c)}
                    aria-label={t('actions.delete')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          <p className="text-right text-xs text-slate-400">
            {creators.length} / {total}
          </p>
        </div>
      )}

      {modal === 'new' && (
        <NewCreatorModal
          onClose={() => setModal(null)}
          onCreated={(id) => {
            setModal(null);
            router.push(`/dashboard/editor?id=${id}`);
          }}
        />
      )}
      {modal === 'invite' && (
        <InviteModal
          creators={creators ?? []}
          onClose={() => setModal(null)}
          onDone={(msg) => {
            toast(msg);
            fetch('/api/agency/invites')
              .then((r) => r.json())
              .then((d) => setInvites(d.invites ?? []))
              .catch(() => {});
            load(filters);
          }}
        />
      )}
      {modal === 'settings' && (
        <AgencySettingsModal agency={agency} onClose={() => setModal(null)} onSaved={() => {
          setModal(null);
          toast(t('agency.settingsSaved'));
          router.refresh();
        }} />
      )}
    </div>
  );
}

// ===========================================================================

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const t = useT();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-lift">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-navy-900">{title}</h2>
          <button type="button" className="btn-ghost !px-2" onClick={onClose} aria-label={t('actions.close')}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

function NewCreatorModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const t = useT();
  const toast = useToast();
  const [displayName, setDisplayName] = useState('');
  const [location, setLocation] = useState('');
  const [headline, setHeadline] = useState('');
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const res = await fetch('/api/agency/creators', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName, location, headline }),
      });
      const data = await res.json();
      if (res.ok) onCreated(data.profile.id);
      else setErrors(data.errors || {});
    } catch {
      toast(t('error.generic'), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={t('agency.newCreator')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label={t('profile.displayName')} error={errors.displayName} required>
          <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Alva Lindqvist" autoFocus />
        </Field>
        <Field label={t('profile.location')} error={errors.location}>
          <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder={t('profile.locationPh')} />
        </Field>
        <Field label={t('profile.headline')} error={errors.headline}>
          <Input value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder={t('profile.headlinePh')} />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            {t('actions.cancel')}
          </button>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? t('actions.loading') : t('actions.add')}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function InviteModal({
  creators,
  onClose,
  onDone,
}: {
  creators: CreatorRow[];
  onClose: () => void;
  onDone: (msg: string) => void;
}) {
  const t = useT();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [profileId, setProfileId] = useState('');
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [inviteUrl, setInviteUrl] = useState('');
  const [copied, setCopied] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const res = await fetch('/api/agency/invites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, profileId: profileId || null }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors || {});
        return;
      }
      if (data.attached) {
        onDone(t('agency.inviteAttach'));
        onClose();
        return;
      }
      if (data.invite?.token) {
        const url = `${window.location.origin}/invite/${data.invite.token}`;
        setInviteUrl(url);
        onDone(t('agency.inviteCreated'));
      }
    } catch {
      toast(t('error.generic'), 'error');
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  return (
    <Modal title={t('agency.inviteTitle')} onClose={onClose}>
      {inviteUrl ? (
        <div>
          <p className="text-sm font-semibold text-navy-900">{t('agency.inviteCreated')}</p>
          <div className="mt-3 flex gap-2">
            <input
              readOnly
              value={inviteUrl}
              className="input flex-1 font-mono text-xs"
              onFocus={(e) => e.target.select()}
            />
            <button type="button" className="btn-primary" onClick={copy}>
              {copied ? <Copy className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? t('actions.copied') : t('actions.copy')}
            </button>
          </div>
          <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
            {t('agency.inviteLinkNote')}
          </p>
          <div className="mt-4 flex justify-end">
            <button type="button" className="btn-secondary" onClick={onClose}>
              {t('actions.close')}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label={t('agency.inviteEmail')} error={errors.email} required>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="creator@email.com"
              autoFocus
            />
          </Field>
          <Field label={t('agency.colCreator')} hint={t('agency.rosterHint')}>
            <Select value={profileId} onChange={(e) => setProfileId(e.target.value)}>
              <option value="">— {t('agency.colCreator')} —</option>
              {creators.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.displayName} {c.ownerEmail ? `(${c.ownerEmail})` : ''}
                </option>
              ))}
            </Select>
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={onClose}>
              {t('actions.cancel')}
            </button>
            <button type="submit" className="btn-primary" disabled={busy}>
              <Mail className="h-4 w-4" />
              {busy ? t('actions.loading') : t('agency.inviteCta')}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

function AgencySettingsModal({
  agency,
  onClose,
  onSaved,
}: {
  agency: Props['agency'];
  onClose: () => void;
  onSaved: () => void;
}) {
  const t = useT();
  const toast = useToast();
  const [name, setName] = useState(agency.name);
  const [description, setDescription] = useState(agency.description);
  const [website, setWebsite] = useState(agency.website);
  const [logo, setLogo] = useState(agency.logo);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      const res = await fetch('/api/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agencyName: name,
          agencyDescription: description,
          agencyWebsite: website || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        toast(firstApiError(data, t('error.generic')), 'error');
        return;
      }
      onSaved();
    } finally {
      setBusy(false);
    }
  }

  async function uploadLogo(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/account/agency-logo', { method: 'POST', body: fd });
    const data = await res.json();
    if (res.ok) {
      setLogo(data.logo);
      toast(t('actions.saved'));
    } else {
      toast(firstApiError(data, t('error.fileType')), 'error');
    }
  }

  return (
    <Modal title={t('agency.settings')} onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-line bg-surface">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Building2 className="h-6 w-6 text-slate-300" />
              </div>
            )}
          </div>
          <div>
            <label className="btn-secondary cursor-pointer !py-2 !text-xs">
              {t('profile.uploadPhoto')}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadLogo(f);
                  e.target.value = '';
                }}
              />
            </label>
            <p className="hint">{t('profile.photoHint')}</p>
          </div>
        </div>
        <Field label={t('auth.agencyName')}>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label={t('account.agencyDescription')}>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} className="!min-h-[90px]" />
        </Field>
        <Field label={t('account.agencyWebsite')}>
          <Input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://…" />
        </Field>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            {t('actions.cancel')}
          </button>
          <button type="button" className="btn-primary" onClick={save} disabled={busy}>
            {busy ? t('actions.saving') : t('actions.save')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
