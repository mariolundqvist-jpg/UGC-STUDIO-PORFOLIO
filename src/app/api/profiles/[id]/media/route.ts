import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { json, notFound, route, validationError } from '@/lib/api';
import { canEditProfile, getProfileById, insertMedia, listMedia } from '@/lib/repo/profiles';
import { saveUpload, validateUpload } from '@/lib/media';
import type { MediaSection } from '@/lib/types';

type Params = { params: Promise<{ id: string }> };

const SECTIONS: MediaSection[] = ['ugc', 'demo', 'testimonials', 'app', 'ai', 'other'];

function str(form: FormData, key: string, fallback = ''): string {
  const v = form.get(key);
  return typeof v === 'string' ? v.trim() : fallback;
}

export const POST = route(async (req: NextRequest, { params }: Params) => {
  const user = await requireSessionUser();
  const { id } = await params;
  const profile = getProfileById(id);
  if (!profile) return notFound();
  if (!canEditProfile(user, profile)) return notFound();

  const form = await req.formData();
  const title = str(form, 'title');
  if (!title) return validationError({ title: 'Title is required' });

  const sectionRaw = str(form, 'section', 'ugc') as MediaSection;
  const section = SECTIONS.includes(sectionRaw) ? sectionRaw : 'ugc';
  const externalUrl = str(form, 'externalUrl');
  const file = form.get('file');

  let kind: 'video' | 'image';
  let source: 'upload' | 'url';
  let filePath: string | null = null;
  let storedUrl: string | null = null;

  if (file instanceof File && file.size > 0) {
    const result = await validateUpload(file);
    if (!result.ok) return validationError({ file: result.error });
    kind = result.data.kind;
    source = 'upload';
    const saved = saveUpload(result.data);
    filePath = saved.filePath;
    storedUrl = saved.publicUrl;
  } else if (externalUrl) {
    if (!/^https?:\/\//i.test(externalUrl)) {
      return validationError({ externalUrl: 'URL must start with http:// or https://' });
    }
    const kindRaw = str(form, 'kind', 'video');
    kind = kindRaw === 'image' ? 'image' : 'video';
    // YouTube / Vimeo links are always video
    if (/youtube\.com|youtu\.be|vimeo\.com|tiktok\.com|instagram\.com/i.test(externalUrl)) kind = 'video';
    source = 'url';
    storedUrl = externalUrl;
  } else {
    return validationError({ file: 'Provide a file or an external URL' });
  }

  const media = insertMedia({
    profileId: id,
    section: section === 'ai' ? 'ai' : section,
    kind,
    title: title.slice(0, 160),
    description: str(form, 'description').slice(0, 1000),
    platform: str(form, 'platform').slice(0, 80),
    campaignCategory: str(form, 'campaignCategory').slice(0, 120),
    source,
    filePath,
    externalUrl: source === 'url' ? externalUrl : null,
    isPublic: str(form, 'isPublic', 'true') !== 'false',
  });

  // Public URL used by the UI for both uploads and external links
  const withUrl = { ...media, url: source === 'upload' ? storedUrl : externalUrl };
  return json({ media: withUrl, all: listMedia(id) }, 201);
});
