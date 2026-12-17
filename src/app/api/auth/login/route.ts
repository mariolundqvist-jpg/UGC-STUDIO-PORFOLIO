import { NextRequest } from 'next/server';
import { createSession, findUserByEmail, mapUser, verifyPassword } from '@/lib/auth';
import { json, route, validationError } from '@/lib/api';
import { parse, loginSchema } from '@/lib/validation';

export const POST = route(async (req: NextRequest) => {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return validationError({ _: 'Invalid JSON body' });
  }

  const result = parse(loginSchema, body);
  if (!result.ok) return validationError(result.errors);

  const row = findUserByEmail(result.data.email);
  if (!row || !verifyPassword(result.data.password, row.password_hash)) {
    return json({ error: 'invalidCredentials' }, 401);
  }

  await createSession(row.id);
  return json({ user: mapUser(row) });
});
