import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { json, notFound, route, validationError } from '@/lib/api';
import { canEditProfile, getProfileById, updateProfile } from '@/lib/repo/profiles';
import { saveUpload, validateUpload } from '@/lib/media';

type Params = { params: Promise<{ id: string }> };

export const POST = route(async (req: NextRequest, { params }: Params) => {
  const user = await requireSessionUser();
  const { id } = await params;
  const profile = getProfileById(id);
  if (!profile) return notFound();
  if (!canEditProfile(user, profile)) return notFound();

  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return validationError({ file: 'No file provided' });

  const result = await validateUpload(file);
  if (!result.ok) return validationError({ file: result.error });

  const { publicUrl } = saveUpload(result.data);
  updateProfile(id, { photo: publicUrl });
  return json({ photo: publicUrl });
});
