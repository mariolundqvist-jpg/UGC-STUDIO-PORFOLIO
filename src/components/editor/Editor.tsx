'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { firstApiError, useT, type DictKey } from '@/lib/i18n-client';
import type {
  MediaSection,
  Offering,
  ProfileDetail,
  Profile,
  SocialLink,
} from '@/lib/types';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { cn, displayStatus, completeness, statusColor } from '@/lib/utils';

type TabKey = 'profile' | 'media' | 'arrange' | 'services' | 'contact' | 'settings';

const SECTIONS: MediaSection[] = ['ugc', 'demo', 'testimonials', 'app', 'ai', 'other'];
const SECTION_LABEL: Record<MediaSection, DictKey> = {
  ugc: 'section.ugc',
  demo: 'section.demo',
  testimonials: 'section.testimonials',
  app: 'section.app',
  ai: 'section.ai',
  other: 'section.other',
};

interface Props {
  initial: ProfileDetail;
  aiConfigured: boolean;
}

export function Editor({ initial, aiConfigured }: Props) {
  const t = useT();
  const toast = useToast();
  const router = useRouter();

  const [detail, setDetail] = useState<ProfileDetail>(initial);
  const [tab, setTab] = useState<TabKey>('profile');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [changes, setChanges] = useState<string[]>([]);
  const [arrangeMode, setArrangeMode] = useState<'engine' | 'llm' | null>(null);

  const p = detail.profile;

  function setP(patch: Partial<Profile>) {
    setDetail((d) => ({ ...d, profile: { ...d.profile, ...patch } }));
  }

  async function refresh() {
    const res = await fetch(`/api/profiles/${p.id}`);
    if (res.ok) setDetail(await res.json());
  }

  async function saveProfile(fields: Record<string, unknown>): Promise<boolean> {
    setSaving(true);
    setErrors({});
    try {
      const res = await fetch(`/api/profiles/${p.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });
      const data = await res.json();
      if (!res.ok) {
        const errs: Record<string, string> = data.errors || {};
        setErrors(errs);
        toast(Object.values(errs)[0] || t('error.generic'), 'error');
        return false;
      }
      setDetail((d) => ({ ...d, profile: data.profile, offerings: data.detail.offerings }));
      toast(t('actions.saved'));
      return true;
    } catch {
      toast(t('error.generic'), 'error');
      return false;
    } finally {
      setSaving(false);
    }
  }

  const comp = useMemo(
    () => completeness(detail.profile, detail.media, detail.offerings),
    [detail],
  );
  const status = displayStatus(detail.profile, comp);

  const tabs: Array<{ key: TabKey; label: string; icon: typeof User }> = [
    { key: 'profile', label: t('tab.profile'), icon: User },
    { key: 'media', label: t('tab.media'), icon: Send },
    { key: 'arrange', label: t('tab.arrange'), icon: Sparkles },
    { key: 'services', label: t('tab.services'), icon: Globe },
    { key: 'contact', label: t('tab.contact'), icon: MessageSquare },
    { key: 'settings', label: t('tab.settings'), icon: MapPin },
  ];

  async function deletePortfolio() {
    if (!window.confirm(t('settings.dangerDesc'))) return;
    const typed = window.prompt(t('settings.deleteConfirm'));
    if (typed !== 'DELETE') return;
    const res = await fetch(`/api/profiles/${p.id}`, { method: 'DELETE' });
    if (res.ok) {
      toast(t('settings.deleted'));
      router.push('/dashboard');
      router.refresh();
    } else {
      toast(t('error.generic'), 'error');
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
      {/* ---------------------------------------------------------------- tabs */}
      <nav className="flex gap-1 overflow-x-auto lg:sticky lg:top-20 lg:h-fit lg:flex-col lg:overflow-visible">
        {tabs.map((tb) => (
          <button
            key={tb.key}
            type="button"
            onClick={() => {
              setTab(tb.key);
              setErrors({});
            }}
            className={cn(
              'flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition',
              tab === tb.key
                ? 'bg-navy-900 text-white shadow-sm'
                : 'text-navy-800 hover:bg-white',
            )}
          >
            <tb.icon className="h-4 w-4" />
            {tb.label}
          </button>
        ))}
        <div className="hidden rounded-xl border border-line bg-white p-3 lg:mt-2 lg:block">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
            {t('dash.completeness')}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-deep">
            <div
              className={cn('h-full rounded-full', comp.score >= 75 ? 'bg-brand-600' : 'bg-amber-400')}
              style={{ width: `${comp.score}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs font-bold text-slate-500">{comp.score}%</p>
          <span
            className={cn(
              'mt-2 inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase',
              statusColor(status),
            )}
          >
            {t(`status.${status}` as 'status.published')}
          </span>
        </div>
      </nav>

      {/* --------------------------------------------------------------- panel */}
      <div className="min-w-0">
        {tab === 'profile' && (
          <ProfileTab
            p={p}
            errors={errors}
            saving={saving}
            onSave={(fields) => saveProfile(fields)}
            onPhoto={async (file) => {
              const fd = new FormData();
              fd.append('file', file);
              const res = await fetch(`/api/profiles/${p.id}/photo`, { method: 'POST', body: fd });
              const data = await res.json();
              if (res.ok) {
                setP({ photo: data.photo });
                toast(t('actions.saved'));
              } else {
                toast(firstApiError(data, t('error.fileType')), 'error');
              }
            }}
          />
        )}

        {tab === 'media' && <MediaTab detail={detail} setDetail={setDetail} onRefresh={refresh} />}

        {tab === 'arrange' && (
          <ArrangeTab
            p={p}
            aiConfigured={aiConfigured}
            changes={changes}
            mode={arrangeMode}
            onDone={(data) => {
              setDetail(data.detail);
              setArrangeMode(data.mode);
              setChanges(
                data.changes.map((c: { code: string; count?: number; message?: string }) => {
                  switch (c.code) {
                    case 'sections':
                      return t('arrange.changeSections').replace('{count}', String(c.count ?? 0));
                    case 'order':
                      return t('arrange.changeOrder');
                    case 'headline':
                      return t('arrange.changeHeadline');
                    case 'intro':
                      return t('arrange.changeIntro');
                    case 'llmFallback':
                      return t('arrange.changeFallback').replace('{message}', c.message ?? '');
                    default:
                      return '';
                  }
                }).filter(Boolean),
              );
              toast(t('arrange.done'));
            }}
          />
        )}

        {tab === 'services' && (
          <ServicesTab
            offerings={detail.offerings}
            saving={saving}
            onSave={async (items) => {
              const ok = await saveProfile({
                offerings: items.map((o) => ({
                  kind: o.kind,
                  title: o.title,
                  description: o.description,
                  deliverables: o.deliverables,
                  price: o.price,
                  currency: o.currency,
                  highlighted: o.highlighted,
                })),
              });
              if (ok) await refresh();
              return ok;
            }}
          />
        )}

        {tab === 'contact' && (
          <ContactTab
            p={p}
            detail={detail}
            errors={errors}
            saving={saving}
            onSave={(fields) => saveProfile(fields)}
            onMarkRead={async (messageId) => {
              await fetch(`/api/profiles/${p.id}/messages/${messageId}`, { method: 'PATCH' });
              await refresh();
            }}
          />
        )}

        {tab === 'settings' && (
          <SettingsTab
            p={p}
            errors={errors}
            saving={saving}
            onSave={(fields) => saveProfile(fields)}
            onDelete={deletePortfolio}
          />
        )}
      </div>
    </div>
  );
}

// ===========================================================================
// Profile tab
// ===========================================================================

function ProfileTab({
  p,
  errors,
  saving,
  onSave,
  onPhoto,
}: {
  p: Profile;
  errors: Record<string, string>;
  saving: boolean;
  onSave: (fields: Record<string, unknown>) => Promise<boolean>;
  onPhoto: (file: File) => Promise<void>;
}) {
  const t = useT();
  const [displayName, setDisplayName] = useState(p.displayName);
  const [headline, setHeadline] = useState(p.headline);
  const [location, setLocation] = useState(p.location);
  const [intro, setIntro] = useState(p.intro);
  const [bio, setBio] = useState(p.bio);
  const [languages, setLanguages] = useState<string[]>(p.languages);
  const [niches, setNiches] = useState<string[]>(p.niches);
  const [socials, setSocials] = useState<SocialLink[]>(p.socials);
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-5">
      <SectionCard title={t('profile.sectionTitle')} subtitle={t('profile.sectionSub')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('profile.displayName')} error={errors.displayName} required>
            <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </Field>
          <Field label={t('profile.location')} error={errors.location}>
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={t('profile.locationPh')}
            />
          </Field>
        </div>
        <Field
          className="mt-4"
          label={t('profile.headline')}
          error={errors.headline}
          labelAction={<SuggestButton profileId={p.id} field="headline" onSuggest={setHeadline} />}
        >
          <Input
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder={t('profile.headlinePh')}
            maxLength={160}
          />
        </Field>
        <Field
          className="mt-4"
          label={t('profile.intro')}
          error={errors.intro}
          hint={`${intro.length}/600`}
          labelAction={<SuggestButton profileId={p.id} field="intro" onSuggest={setIntro} />}
        >
          <Textarea
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
            placeholder={t('profile.introPh')}
            className="!min-h-[80px]"
            maxLength={600}
          />
        </Field>
        <Field
          className="mt-4"
          label={t('profile.bio')}
          error={errors.bio}
          hint={`${bio.length}/5000`}
          labelAction={<SuggestButton profileId={p.id} field="bio" onSuggest={setBio} />}
        >
          <Textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder={t('profile.bioPh')}
            className="!min-h-[160px]"
            maxLength={5000}
          />
        </Field>

        <div className="mt-4 flex items-center gap-4">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-line bg-surface">
            {p.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.photo} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                400×400
              </div>
            )}
          </div>
          <div>
            <p className="label !mb-1">{t('profile.photo')}</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onPhoto(f);
                e.target.value = '';
              }}
            />
            <button type="button" className="btn-secondary !py-2 !text-xs" onClick={() => fileRef.current?.click()}>
              {t('profile.uploadPhoto')}
            </button>
            <p className="hint">{t('profile.photoHint')}</p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            className="btn-primary"
            disabled={saving}
            onClick={() =>
              onSave({ displayName, headline, location, intro, bio, languages, niches, socials })
            }
          >
            {saving ? t('actions.saving') : t('actions.save')}
          </button>
        </div>
      </SectionCard>

      <SectionCard title={t('profile.languages')}>
        <ChipList values={languages} onChange={setLanguages} placeholder={t('profile.languagesPh')} />
        <p className="label mt-5">{t('profile.niches')}</p>
        <ChipList values={niches} onChange={setNiches} placeholder={t('profile.nichesPh')} />
      </SectionCard>

      <SectionCard title={t('profile.socials')}>
        <div className="space-y-2">
          {socials.map((s, i) => (
            <div key={i} className="flex gap-2">
              <Input
                value={s.platform}
                placeholder={t('profile.socialPlatform')}
                onChange={(e) =>
                  setSocials((list) =>
                    list.map((x, j) => (j === i ? { ...x, platform: e.target.value } : x)),
                  )
                }
                className="max-w-[160px]"
              />
              <Input
                value={s.url}
                placeholder={t('profile.socialUrl')}
                onChange={(e) =>
                  setSocials((list) =>
                    list.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)),
                  )
                }
              />
              <button
                type="button"
                className="btn-ghost !px-2.5 text-red-500 hover:!bg-red-50"
                onClick={() => setSocials((list) => list.filter((_, j) => j !== i))}
                aria-label={t('actions.remove')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn-secondary mt-3 !py-2 !text-xs"
          onClick={() => setSocials((l) => [...l, { platform: '', url: '' }])}
        >
          <Plus className="h-3.5 w-3.5" /> {t('profile.addSocial')}
        </button>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            className="btn-primary"
            disabled={saving}
            onClick={() => onSave({ languages, niches, socials })}
          >
            {saving ? t('actions.saving') : t('actions.save')}
          </button>
        </div>
      </SectionCard>
    </div>
  );
}

function ChipList({
  values,
  onChange,
  placeholder,
}: {
  values: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const t = useT();
  const [draft, setDraft] = useState('');

  function add() {
    const v = draft.trim();
    if (v && !values.includes(v)) onChange([...values, v]);
    setDraft('');
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {values.map((v) => (
          <span key={v} className="chip !text-sm">
            {v}
            <button
              type="button"
              onClick={() => onChange(values.filter((x) => x !== v))}
              className="ml-1 rounded-full p-0.5 hover:bg-brand-100"
              aria-label={t('actions.remove')}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        {values.length === 0 && <span className="text-sm text-slate-400">—</span>}
      </div>
      <div className="mt-3 flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          className="max-w-sm"
        />
        <button type="button" className="btn-secondary !py-2 !text-xs" onClick={add}>
          {t('actions.add')}
        </button>
      </div>
    </div>
  );
}

// ===========================================================================
// Media tab
// ===========================================================================

function MediaTab({
  detail,
  setDetail,
  onRefresh,
}: {
  detail: ProfileDetail;
  setDetail: React.Dispatch<React.SetStateAction<ProfileDetail>>;
  onRefresh: () => Promise<void>;
}) {
  const t = useT();
  const toast = useToast();
  const [mode, setMode] = useState<'upload' | 'link'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [kind, setKind] = useState<'video' | 'image'>('video');
  const [title, setTitle] = useState('');
  const [section, setSection] = useState<MediaSection>('ugc');
  const [platform, setPlatform] = useState('');
  const [campaign, setCampaign] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  async function addMedia(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    if (!title.trim()) {
      setErrors({ title: t('error.required') });
      return;
    }
    if (mode === 'upload' && !file) {
      setErrors({ file: t('error.required') });
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('section', section);
      fd.append('platform', platform);
      fd.append('campaignCategory', campaign);
      fd.append('description', description);
      fd.append('isPublic', String(isPublic));
      if (mode === 'upload' && file) fd.append('file', file);
      else {
        fd.append('externalUrl', url);
        fd.append('kind', kind);
      }
      const res = await fetch(`/api/profiles/${detail.profile.id}/media`, {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        const errs: Record<string, string> = data.errors || {};
        setErrors(errs);
        toast(Object.values(errs)[0] || t('error.generic'), 'error');
        return;
      }
      toast(t('actions.saved'));
      setFile(null);
      setUrl('');
      setTitle('');
      setPlatform('');
      setCampaign('');
      setDescription('');
      if (fileRef.current) fileRef.current.value = '';
      await onRefresh();
    } catch {
      toast(t('error.generic'), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* add form */}
      <SectionCard title={t('media.title')} subtitle={t('media.sub')}>
        <div className="mb-4 flex gap-2">
          {(['upload', 'link'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn(
                'rounded-lg px-3.5 py-2 text-xs font-bold transition',
                mode === m ? 'bg-brand-600 text-white' : 'bg-surface-deep text-slate-600',
              )}
            >
              {m === 'upload' ? t('media.upload') : t('media.externalUrl')}
            </button>
          ))}
        </div>

        <form onSubmit={addMedia} className="space-y-4" noValidate>
          {mode === 'upload' ? (
            <Field label={t('media.upload')} error={errors.file}>
              <input
                ref={fileRef}
                type="file"
                accept="video/*,image/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full cursor-pointer rounded-xl border border-dashed border-brand-300 bg-brand-50/50 px-4 py-4 text-sm text-navy-800 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-600 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white hover:bg-brand-50"
              />
              <p className="hint">{t('media.orUrl')}</p>
            </Field>
          ) : (
            <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
              <Field label={t('media.externalUrl')} error={errors.externalUrl}>
                <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={t('media.urlPh')} />
              </Field>
              <Field label={t('media.kind')}>
                <Select value={kind} onChange={(e) => setKind(e.target.value as 'video' | 'image')}>
                  <option value="video">{t('media.kindVideo')}</option>
                  <option value="image">{t('media.kindImage')}</option>
                </Select>
              </Field>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('media.itemTitle')} error={errors.title} required>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Morning routine — Oatly" />
            </Field>
            <Field label={t('media.section')}>
              <Select value={section} onChange={(e) => setSection(e.target.value as MediaSection)}>
                {SECTIONS.map((s) => (
                  <option key={s} value={s}>
                    {t(SECTION_LABEL[s])}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t('media.platform')}>
              <Input
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                placeholder={t('media.platformPh')}
              />
            </Field>
            <Field label={t('media.campaign')}>
              <Input
                value={campaign}
                onChange={(e) => setCampaign(e.target.value)}
                placeholder={t('media.campaignPh')}
              />
            </Field>
          </div>
          <Field label={t('media.itemDesc')}>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="!min-h-[70px]"
            />
          </Field>
          <label className="flex items-center gap-2 text-sm font-medium text-navy-800">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="h-4 w-4 rounded border-line text-brand-600 accent-brand-600"
            />
            {t('media.publicOn')}
          </label>
          <button type="submit" className="btn-primary" disabled={busy}>
            <Plus className="h-4 w-4" />
            {busy ? t('media.uploading') : t('media.addCta')}
          </button>
        </form>
      </SectionCard>

      {/* list */}
      {detail.media.length === 0 ? (
        <div className="card p-8 text-center text-sm text-slate-500">{t('media.empty')}</div>
      ) : (
        <div className="space-y-4">
          {detail.media.map((item) => (
            <MediaRow
              key={item.id}
              item={item}
              profileId={detail.profile.id}
              onChanged={onRefresh}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function MediaRow({
  item,
  profileId,
  onChanged,
}: {
  item: ProfileDetail['media'][number];
  profileId: string;
  onChanged: () => Promise<void>;
}) {
  const t = useT();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState({
    title: item.title,
    description: item.description,
    platform: item.platform,
    campaignCategory: item.campaignCategory,
    section: item.section,
    isPublic: item.isPublic,
  });

  const src =
    item.source === 'upload' && item.filePath
      ? `/api/media/file/${item.filePath.split('/').pop()}`
      : item.externalUrl;

  async function patch(body: Record<string, unknown>, silent = false) {
    setBusy(true);
    try {
      const res = await fetch(`/api/media/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json();
        toast(firstApiError(data, t('error.generic')), 'error');
        return;
      }
      if (!silent) toast(t('actions.saved'));
      await onChanged();
    } catch {
      toast(t('error.generic'), 'error');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(t('media.deleteConfirm'))) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/media/${item.id}`, { method: 'DELETE' });
      if (res.ok) {
        toast(t('actions.deleted'));
        await onChanged();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-4">
      <div className="flex gap-4">
        <div className="h-24 w-40 shrink-0 overflow-hidden rounded-xl bg-navy-900">
          {item.kind === 'video' ? (
            <video src={src ?? undefined} preload="metadata" muted className="h-full w-full object-cover" />
          ) : src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-bold text-navy-900">{item.title}</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <span className="chip !py-0.5 !text-[10px]">{t(SECTION_LABEL[item.section])}</span>
                {item.platform && (
                  <span className="rounded-full bg-surface-deep px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                    {item.platform}
                  </span>
                )}
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[10px] font-bold',
                    item.isPublic ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-500',
                  )}
                >
                  {item.isPublic ? t('media.isPublic') : 'Hidden'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                className="btn-ghost !px-2 !py-1.5"
                onClick={() => patch({ action: 'up' }, true)}
                aria-label={t('media.moveUp')}
                title={t('media.moveUp')}
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                className="btn-ghost !px-2 !py-1.5"
                onClick={() => patch({ action: 'down' }, true)}
                aria-label={t('media.moveDown')}
                title={t('media.moveDown')}
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                className="btn-ghost !px-2 !py-1.5"
                onClick={() => setOpen((v) => !v)}
              >
                {t('actions.edit')}
              </button>
              <button
                type="button"
                className="btn-ghost !px-2 !py-1.5 text-red-500 hover:!bg-red-50"
                onClick={remove}
                aria-label={t('actions.delete')}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {open && (
        <div className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
          <Field label={t('media.itemTitle')}>
            <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </Field>
          <Field label={t('media.section')}>
            <Select
              value={draft.section}
              onChange={(e) => setDraft({ ...draft, section: e.target.value as MediaSection })}
            >
              {SECTIONS.map((s) => (
                <option key={s} value={s}>
                  {t(SECTION_LABEL[s])}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('media.platform')}>
            <Input
              value={draft.platform}
              onChange={(e) => setDraft({ ...draft, platform: e.target.value })}
            />
          </Field>
          <Field label={t('media.campaign')}>
            <Input
              value={draft.campaignCategory}
              onChange={(e) => setDraft({ ...draft, campaignCategory: e.target.value })}
            />
          </Field>
          <Field className="sm:col-span-2" label={t('media.itemDesc')}>
            <Textarea
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className="!min-h-[70px]"
            />
          </Field>
          <label className="flex items-center gap-2 text-sm font-medium text-navy-800">
            <input
              type="checkbox"
              checked={draft.isPublic}
              onChange={(e) => setDraft({ ...draft, isPublic: e.target.checked })}
              className="h-4 w-4 accent-brand-600"
            />
            {t('media.publicOn')}
          </label>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" className="btn-secondary !py-2 !text-xs" onClick={() => setOpen(false)}>
              {t('actions.cancel')}
            </button>
            <button
              type="button"
              className="btn-primary !py-2 !text-xs"
              disabled={busy}
              onClick={() => patch(draft)}
            >
              {busy ? t('actions.saving') : t('actions.save')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ===========================================================================
// Arrange tab
// ===========================================================================

function ArrangeTab({
  p,
  aiConfigured,
  changes,
  mode,
  onDone,
}: {
  p: Profile;
  aiConfigured: boolean;
  changes: string[];
  mode: 'engine' | 'llm' | null;
  onDone: (data: { detail: ProfileDetail; mode: 'engine' | 'llm'; changes: Array<{ code: string; count?: number; message?: string }> }) => void;
}) {
  const t = useT();
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const res = await fetch(`/api/profiles/${p.id}/arrange`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        return;
      }
      onDone(data);
    } finally {
      setBusy(false);
    }
  }

  return (
    <SectionCard title={t('arrange.title')} subtitle={t('arrange.sub')}>
      <div
        className={cn(
          'flex items-start gap-3 rounded-xl border p-4',
          aiConfigured ? 'border-violet-200 bg-violet-50' : 'border-brand-200 bg-brand-50',
        )}
      >
        <Sparkles
          className={cn('mt-0.5 h-5 w-5 shrink-0', aiConfigured ? 'text-violet-600' : 'text-brand-600')}
        />
        <div>
          <p className="text-sm font-bold text-navy-900">
            {aiConfigured ? t('arrange.aiMode') : t('arrange.engineMode')}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
            {aiConfigured ? t('arrange.aiNote') : t('arrange.engineNote')}
          </p>
        </div>
        <span
          className={cn(
            'ml-auto shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide',
            aiConfigured ? 'bg-violet-600 text-white' : 'bg-brand-600 text-white',
          )}
        >
          {aiConfigured ? 'AI' : 'Engine'}
        </span>
      </div>

      <button type="button" className="btn-primary mt-5" onClick={run} disabled={busy}>
        <Sparkles className="h-4 w-4" />
        {busy ? t('arrange.running') : t('arrange.run')}
      </button>

      {mode && changes.length > 0 && (
        <div className="mt-5 rounded-xl border border-line bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {t('arrange.changes')}
          </p>
          <ul className="mt-2 space-y-1.5">
            {changes.map((c) => (
              <li key={c} className="flex items-start gap-2 text-sm text-navy-800">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" strokeWidth={3} />
                {c}
              </li>
            ))}
          </ul>
        </div>
      )}
      {mode && changes.length === 0 && (
        <p className="mt-5 text-sm text-slate-500">{t('arrange.noChanges')}</p>
      )}
    </SectionCard>
  );
}

// ===========================================================================
// Services tab
// ===========================================================================

function ServicesTab({
  offerings,
  saving,
  onSave,
}: {
  offerings: Offering[];
  saving: boolean;
  onSave: (items: Offering[]) => Promise<boolean>;
}) {
  const t = useT();
  const [items, setItems] = useState<Offering[]>(offerings);

  function update(i: number, patch: Partial<Offering>) {
    setItems((list) => list.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  }

  function add(kind: 'service' | 'package') {
    setItems((list) => [
      ...list,
      {
        id: `tmp_${Date.now()}`,
        profileId: '',
        kind,
        title: '',
        description: '',
        deliverables: [],
        price: null,
        currency: 'USD',
        highlighted: kind === 'package' && list.filter((x) => x.kind === 'package').length === 0,
        position: list.length,
      },
    ]);
  }

  return (
    <div className="space-y-5">
      <SectionCard title={t('services.title')} subtitle={t('services.sub')}>
        {items.length === 0 && <p className="text-sm text-slate-500">{t('services.empty')}</p>}

        <div className="space-y-4">
          {items.map((item, i) => (
            <div key={item.id} className="rounded-xl border border-line p-4">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    'rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide',
                    item.kind === 'package' ? 'bg-navy-900 text-white' : 'bg-brand-50 text-brand-700',
                  )}
                >
                  {item.kind === 'package' ? t('offering.kindPackage') : t('offering.kindService')}
                </span>
                <button
                  type="button"
                  className="btn-ghost !px-2 !py-1.5 text-red-500 hover:!bg-red-50"
                  onClick={() => setItems((list) => list.filter((_, j) => j !== i))}
                  aria-label={t('actions.delete')}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Field label={t('offering.title')} required>
                  <Input value={item.title} onChange={(e) => update(i, { title: e.target.value })} />
                </Field>
                <Field label={t('offering.price')}>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min={0}
                      step="0.01"
                      value={item.price ?? ''}
                      placeholder={t('offering.pricePh')}
                      className="flex-1"
                      onChange={(e) =>
                        update(i, { price: e.target.value === '' ? null : Number(e.target.value) })
                      }
                    />
                    <Select
                      value={item.currency}
                      onChange={(e) => update(i, { currency: e.target.value })}
                      className="w-[92px]"
                      aria-label={t('offering.currency')}
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="SEK">SEK</option>
                      <option value="GBP">GBP</option>
                    </Select>
                  </div>
                </Field>
                <Field className="sm:col-span-2" label={t('offering.desc')}>
                  <Input value={item.description} onChange={(e) => update(i, { description: e.target.value })} />
                </Field>
                <Field className="sm:col-span-2" label={t('offering.deliverables')} hint={t('offering.deliverablesPh')}>
                  <Textarea
                    value={item.deliverables.join('\n')}
                    onChange={(e) =>
                      update(i, {
                        deliverables: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean),
                      })
                    }
                    placeholder={t('offering.deliverablesPh')}
                    className="!min-h-[90px]"
                  />
                </Field>
              </div>

              {item.kind === 'package' && (
                <label className="mt-1 flex items-center gap-2 text-sm font-medium text-navy-800">
                  <input
                    type="checkbox"
                    checked={item.highlighted}
                    onChange={(e) => update(i, { highlighted: e.target.checked })}
                    className="h-4 w-4 accent-brand-600"
                  />
                  {t('offering.highlighted')}
                </label>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn-secondary !py-2 !text-xs" onClick={() => add('service')}>
            {t('services.addService')}
          </button>
          <button type="button" className="btn-secondary !py-2 !text-xs" onClick={() => add('package')}>
            {t('services.addPackage')}
          </button>
        </div>

        <div className="mt-5 flex justify-end border-t border-line pt-4">
          <button
            type="button"
            className="btn-primary"
            disabled={saving || items.some((x) => !x.title.trim())}
            onClick={() => onSave(items)}
          >
            {saving ? t('actions.saving') : t('actions.save')}
          </button>
        </div>
      </SectionCard>
    </div>
  );
}

// ===========================================================================
// Contact tab
// ===========================================================================

function ContactTab({
  p,
  detail,
  errors,
  saving,
  onSave,
  onMarkRead,
}: {
  p: Profile;
  detail: ProfileDetail;
  errors: Record<string, string>;
  saving: boolean;
  onSave: (fields: Record<string, unknown>) => Promise<boolean>;
  onMarkRead: (id: string) => Promise<void>;
}) {
  const t = useT();
  const [contactEmail, setContactEmail] = useState(p.contactEmail);
  const [contactMode, setContactMode] = useState(p.contactMode);

  return (
    <div className="space-y-5">
      <SectionCard title={t('contact.tabTitle')} subtitle={t('contact.inboxNote')}>
        <Field label={t('profile.contactEmail')} error={errors.contactEmail}>
          <Input
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="hello@creator.com"
          />
        </Field>

        <p className="label mt-4">{t('contact.mode')}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {([
            ['email', t('profile.modeEmail'), Mail],
            ['form', t('profile.modeForm'), MessageSquare],
          ] as const).map(([mode, label, Icon]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setContactMode(mode)}
              className={cn(
                'flex items-start gap-2.5 rounded-xl border px-4 py-3 text-left text-sm transition',
                contactMode === mode
                  ? 'border-brand-500 bg-brand-50 shadow-glow'
                  : 'border-line bg-white hover:border-brand-200',
              )}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <span className="font-medium text-navy-900">{label}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            className="btn-primary"
            disabled={saving}
            onClick={() => onSave({ contactEmail, contactMode })}
          >
            {saving ? t('actions.saving') : t('actions.save')}
          </button>
        </div>
      </SectionCard>

      <SectionCard title={t('contact.inboxNote')}>
        {detail.messages.length === 0 ? (
          <p className="text-sm text-slate-500">{t('contact.noMessages')}</p>
        ) : (
          <ul className="space-y-3">
            {detail.messages.map((m) => (
              <li
                key={m.id}
                className={cn(
                  'rounded-xl border p-4',
                  m.isRead ? 'border-line bg-white' : 'border-brand-200 bg-brand-50/60',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-navy-900">
                    {m.senderName}{' '}
                    <span className="font-normal text-slate-400">· {m.senderEmail}</span>
                  </p>
                  <div className="flex items-center gap-2">
                    {!m.isRead && (
                      <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        {t('contact.unread')}
                      </span>
                    )}
                    <span className="text-xs text-slate-400">{m.createdAt.slice(0, 10)}</span>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{m.message}</p>
                {!m.isRead && (
                  <button
                    type="button"
                    className="btn-ghost mt-2 !py-1 !text-xs"
                    onClick={() => onMarkRead(m.id)}
                  >
                    <Check className="h-3.5 w-3.5" /> {t('contact.markRead')}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}

// ===========================================================================
// Settings tab
// ===========================================================================

function SettingsTab({
  p,
  errors,
  saving,
  onSave,
  onDelete,
}: {
  p: Profile;
  errors: Record<string, string>;
  saving: boolean;
  onSave: (fields: Record<string, unknown>) => Promise<boolean>;
  onDelete: () => void;
}) {
  const t = useT();
  const router = useRouter();
  const toast = useToast();
  const [slug, setSlug] = useState(p.slug);
  const [showAiSection, setShowAiSection] = useState(p.showAiSection);
  const [duplicateBusy, setDuplicateBusy] = useState(false);

  async function duplicatePortfolio() {
    setDuplicateBusy(true);
    try {
      const res = await fetch(`/api/profiles/${p.id}/duplicate`, { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.profile) {
        toast(t('settings.duplicated'));
        router.push(`/dashboard/editor?id=${data.profile.id}`);
        router.refresh();
      } else {
        toast(firstApiError(data, t('error.generic')), 'error');
      }
    } catch {
      toast(t('error.generic'), 'error');
    } finally {
      setDuplicateBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <SectionCard title={t('settings.title')}>
        <Field
          label={t('settings.slug')}
          error={errors.slug}
          hint={t('settings.slugHint')}
        >
          <div className="flex items-center gap-0">
            <span className="rounded-l-xl border border-r-0 border-line bg-surface-deep px-3 py-2.5 text-sm font-medium text-slate-500">
              /p/
            </span>
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
              className="rounded-l-none"
            />
          </div>
        </Field>

        <label className="mt-5 flex items-start gap-3">
          <input
            type="checkbox"
            checked={showAiSection}
            onChange={(e) => setShowAiSection(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-brand-600"
          />
          <span>
            <span className="block text-sm font-semibold text-navy-900">{t('settings.showAi')}</span>
            <span className="block text-xs text-slate-500">{t('settings.showAiHint')}</span>
          </span>
        </label>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <Link
            href={`/dashboard/preview?id=${p.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5" /> {t('actions.preview')}
          </Link>
          <button
            type="button"
            className="btn-primary"
            disabled={saving}
            onClick={() => onSave({ slug, showAiSection })}
          >
            {saving ? t('actions.saving') : t('actions.save')}
          </button>
        </div>
      </SectionCard>

      <div className="rounded-2xl border border-line bg-white p-6">
        <h3 className="font-bold text-navy-900">{t('settings.duplicate')}</h3>
        <p className="mt-1 text-sm text-slate-500">{t('settings.duplicateHint')}</p>
        <button
          type="button"
          className="btn-secondary mt-4"
          disabled={duplicateBusy}
          onClick={duplicatePortfolio}
        >
          <Copy className="h-4 w-4" />
          {duplicateBusy ? t('actions.loading') : t('settings.duplicate')}
        </button>
      </div>

      <div className="rounded-2xl border border-red-200 bg-white p-6">
        <h3 className="font-bold text-red-600">{t('settings.danger')}</h3>
        <p className="mt-1 text-sm text-slate-500">{t('settings.dangerDesc')}</p>
        <button type="button" className="btn-danger mt-4" onClick={onDelete}>
          <Trash2 className="h-4 w-4" /> {t('actions.delete')}
        </button>
      </div>
    </div>
  );
}

// ===========================================================================
// shared bits
// ===========================================================================

function SectionCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card p-6">
      <h2 className="text-lg font-extrabold tracking-tight text-navy-900">{title}</h2>
      {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/**
 * Suggests AI copy for a field. Cycle by clicking again — each click returns
 * the next option. Reports the active mode (engine vs LLM) honestly.
 */
function SuggestButton({
  profileId,
  field,
  onSuggest,
}: {
  profileId: string;
  field: 'headline' | 'intro' | 'bio';
  onSuggest: (value: string) => void;
}) {
  const t = useT();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [variant, setVariant] = useState(0);
  const [mode, setMode] = useState<'engine' | 'llm' | null>(null);

  async function run() {
    setBusy(true);
    try {
      const res = await fetch(`/api/profiles/${profileId}/suggest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ field, variant }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(firstApiError(data, t('error.generic')), 'error');
        return;
      }
      onSuggest(data.suggestion);
      setMode(data.mode);
      setVariant((v) => v + 1);
    } catch {
      toast(t('error.generic'), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="flex items-center gap-1.5">
      <button
        type="button"
        className="btn-ghost !px-2 !py-1 !text-[11px]"
        onClick={run}
        disabled={busy}
      >
        <Sparkles className="h-3 w-3" />
        {busy ? t('profile.suggesting') : t('profile.suggest')}
      </button>
      {mode && (
        <span className="text-[10px] font-semibold text-slate-400">
          {mode === 'llm' ? t('arrange.aiMode') : t('arrange.engineMode')}
        </span>
      )}
    </span>
  );
}
