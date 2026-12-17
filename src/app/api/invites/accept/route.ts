import { NextRequest } from 'next/server';
import { requireSessionUser } from '@/lib/auth';
import { json, route, validationError } from '@/lib/api';
import { acceptInvite } from '@/lib/repo/users';
import { parse, acceptInviteSchema } from '@/lib/validation';

export const POST = route(async (req: NextRequest) => {
  const user = await requireSessionUser();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return validationError({ _: 'Invalid JSON body' });
  }
  const result = parse(acceptInviteSchema, body);
  if (!result.ok) return validationError(result.errors);

  const outcome = acceptInvite(result.data.token, user.id, user.email);
  if (!outcome.ok) {
    return json({ error: outcome.error === 'email' ? 'emailMismatch' : 'invalidInvite' }, 400);
  }
  return json({ ok: true });
});
