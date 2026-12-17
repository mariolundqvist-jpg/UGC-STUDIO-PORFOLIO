import { NextRequest } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { requireSessionUser } from '@/lib/auth';
import { json, route, validationError } from '@/lib/api';
import { saveUpload, validateUpload } from '@/lib/media';
import { updateUser } from '@/lib/repo/users';

/** Upload an agency logo (agencies only). */
export const POST = route(async (req: NextRequest) => {
  const user = await requireSessionUser();
  if (user.role !== 'agency') return json({ error: 'needAgency' }, 403);

  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return validationError({ file: 'No file provided' });

  const result = await validateUpload(file);
  if (!result.ok) return validationError({ file: result.error });
  if (result.data.kind !== 'image') return validationError({ file: 'Logo must be an image' });

  // Remove a previously uploaded logo file (best effort)
  if (user.agencyLogo?.startsWith('/api/media/file/')) {
    try {
      const root = path.resolve('storage/uploads');
      const abs = path.resolve('storage/uploads', user.agencyLogo.replace('/api/media/file/', ''));
      if (abs.startsWith(root)) fs.rmSync(abs, { force: true });
    } catch {
      // best effort
    }
  }

  const { publicUrl } = saveUpload(result.data);
  updateUser(user.id, { agency_logo: publicUrl });
  return json({ logo: publicUrl });
});
