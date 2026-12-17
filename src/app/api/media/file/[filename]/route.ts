import fs from 'node:fs';
import { Readable } from 'node:stream';
import { NextRequest } from 'next/server';
import { contentTypeFor, resolveMediaFile } from '@/lib/media';

function toWebStream(stream: fs.ReadStream): ReadableStream {
  return Readable.toWeb(stream) as unknown as ReadableStream;
}

type Params = { params: Promise<{ filename: string }> };

/**
 * Serves uploaded media with HTTP Range support (required for <video> seeking).
 * Filenames are server-generated random ids — validated against a strict pattern.
 */
export async function GET(req: NextRequest, { params }: Params) {
  const { filename } = await params;
  // Server-generated names only: letters, digits, underscores, hyphens + one extension.
  if (!/^[a-z0-9_-]+\.[a-z0-9]{2,5}$/.test(filename) || filename.includes('..')) {
    return new Response('Not found', { status: 404 });
  }
  const abs = resolveMediaFile(`storage/uploads/${filename}`);
  if (!abs || !fs.existsSync(abs)) return new Response('Not found', { status: 404 });

  const stat = fs.statSync(abs);
  const ext = filename.split('.').pop() || '';
  const contentType = contentTypeFor(ext);
  const cacheControl =
    contentType.startsWith('video/') || contentType.startsWith('image/')
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=3600';

  const range = req.headers.get('range');

  if (range) {
    const match = /bytes=(\d*)-(\d*)/.exec(range);
    if (match) {
      const startStr = match[1];
      const endStr = match[2];
      let start = startStr ? parseInt(startStr, 10) : 0;
      let end = endStr ? parseInt(endStr, 10) : stat.size - 1;
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= stat.size) {
        return new Response(null, {
          status: 416,
          headers: { 'Content-Range': `bytes */${stat.size}` },
        });
      }
      end = Math.min(end, stat.size - 1);
      const chunk = fs.createReadStream(abs, { start, end });
      return new Response(toWebStream(chunk), {
        status: 206,
        headers: {
          'Content-Type': contentType,
          'Content-Length': String(end - start + 1),
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Cache-Control': cacheControl,
        },
      });
    }
  }

  const stream = fs.createReadStream(abs);
  return new Response(toWebStream(stream), {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Length': String(stat.size),
      'Accept-Ranges': 'bytes',
      'Cache-Control': cacheControl,
    },
  });
}
