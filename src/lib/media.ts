import fs from 'node:fs';
import path from 'node:path';
import { newId } from './db';

/** Max upload sizes (bytes) */
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB

const VIDEO_EXT = new Set(['mp4', 'webm', 'mov', 'm4v', 'ogv']);
const IMAGE_EXT = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif']);

const VIDEO_MIME = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-m4v',
  'video/ogg',
]);
const IMAGE_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

export type UploadKind = 'video' | 'image';

export interface ValidatedUpload {
  kind: UploadKind;
  ext: string;
  buffer: Buffer;
}

/** Validates an uploaded file (type + size) and reads its bytes. */
export async function validateUpload(
  file: File,
): Promise<{ ok: true; data: ValidatedUpload } | { ok: false; error: 'fileType' | 'fileTooLarge' }> {
  const name = (file.name || '').toLowerCase();
  const ext = name.includes('.') ? name.split('.').pop()! : '';
  const type = (file.type || '').toLowerCase();

  const isVideo = VIDEO_EXT.has(ext) || VIDEO_MIME.has(type);
  const isImage = !isVideo && (IMAGE_EXT.has(ext) || IMAGE_MIME.has(type));
  if (!isVideo && !isImage) return { ok: false, error: 'fileType' };
  if (file.size <= 0) return { ok: false, error: 'fileType' };

  const kind: UploadKind = isVideo ? 'video' : 'image';
  const max = kind === 'video' ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > max) return { ok: false, error: 'fileTooLarge' };

  const safeExt = isVideo
    ? VIDEO_EXT.has(ext)
      ? ext
      : 'mp4'
    : IMAGE_EXT.has(ext)
      ? ext
      : 'jpg';

  const buffer = Buffer.from(await file.arrayBuffer());
  return { ok: true, data: { kind, ext: safeExt, buffer } };
}

export function saveUpload(data: ValidatedUpload): { filePath: string; publicUrl: string } {
  const root = path.resolve('storage/uploads');
  fs.mkdirSync(root, { recursive: true });
  const filename = `${newId('up')}.${data.ext}`;
  const abs = path.join(root, filename);
  fs.writeFileSync(abs, data.buffer, { mode: 0o644 });
  return { filePath: `storage/uploads/${filename}`, publicUrl: `/api/media/file/${filename}` };
}

/** Resolves a stored file path safely inside storage/uploads, or null. */
export function resolveMediaFile(filePath: string): string | null {
  const root = path.resolve('storage/uploads');
  const abs = path.resolve(filePath);
  if (!abs.startsWith(root)) return null;
  if (!fs.existsSync(abs)) return null;
  return abs;
}

export function contentTypeFor(ext: string): string {
  switch (ext.toLowerCase()) {
    case 'mp4':
    case 'm4v':
      return 'video/mp4';
    case 'webm':
      return 'video/webm';
    case 'mov':
      return 'video/quicktime';
    case 'ogv':
      return 'video/ogg';
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'gif':
      return 'image/gif';
    case 'avif':
      return 'image/avif';
    default:
      return 'application/octet-stream';
  }
}
