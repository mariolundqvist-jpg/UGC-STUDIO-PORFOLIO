import { NextRequest } from 'next/server';
import { createSession, createUser, findUserByEmail } from '@/lib/auth';
import { json, route, validationError } from '@/lib/api';
import { getLocale } from '@/lib/i18n-server';
import { autoAcceptInvites } from '@/lib/repo/users';
import { parse, signupSchema } from '@/lib/validation';

export const POST = route(async (req: NextRequest) => {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return validationError({ _: 'Invalid JSON body' });
  }

  const result = parse(signupSchema, body);
  if (!result.ok) return validationError(result.errors);

  if (findUserByEmail(result.data.email)) {
    return json({ error: 'emailTaken' }, 409);
  }

  const locale = result.data.locale ?? (await getLocale());
  const user = createUser({ ...result.data, locale });

  // Attach any pending invites sent to this email (agency collaboration).
  try {
    autoAcceptInvites(user.id, user.email);
  } catch (err) {
    console.error('[signup] auto-accept invites failed', err);
  }

  await createSession(user.id);
  return json({ user });
});
