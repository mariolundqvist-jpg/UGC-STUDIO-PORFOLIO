import { NextRequest } from 'next/server';
import { json, route, validationError } from '@/lib/api';
import { getProfileById, insertMessage } from '@/lib/repo/profiles';
import { parse, contactSchema } from '@/lib/validation';

type Params = { params: Promise<{ id: string }> };

/** Public endpoint — brands send messages through the published portfolio. */
export const POST = route(async (req: NextRequest, { params }: Params) => {
  const { id } = await params;
  const profile = getProfileById(id);
  if (!profile || profile.status !== 'published') {
    return json({ error: 'notFound' }, 404);
  }
  const contactEmail = profile.contactEmail.trim();
  const formAllowed = profile.contactMode === 'form' || !contactEmail;
  if (!formAllowed) {
    return json({ error: 'formDisabled' }, 400);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return validationError({ _: 'Invalid JSON body' });
  }
  const result = parse(contactSchema, body);
  if (!result.ok) return validationError(result.errors);

  // Basic spam guard: reject obvious link-only messages
  const msg = result.data.message;
  if ((msg.match(/https?:\/\//g) || []).length > 3) {
    return validationError({ message: 'Too many links in message' });
  }

  insertMessage({
    profileId: id,
    senderName: result.data.name,
    senderEmail: result.data.email,
    message: msg,
  });
  return json({ ok: true });
});
