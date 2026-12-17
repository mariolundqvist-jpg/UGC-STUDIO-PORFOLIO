import { NextRequest } from 'next/server';
import { hashPassword } from '@/lib/auth';
import { json, route, validationError } from '@/lib/api';
import { getDb } from '@/lib/db';
import { consumePasswordReset } from '@/lib/passwordReset';
import { z } from 'zod';
import { parse } from '@/lib/validation';

const resetSchema = z.object({
  token: z.string().trim().min(1),
  password: z.string().min(8, 'Password must be at least 8 characters').max(200),
});

export const POST = route(async (req: NextRequest) => {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return validationError({ _: 'Invalid JSON body' });
  }
  const result = parse(resetSchema, body);
  if (!result.ok) return validationError(result.errors);

  const consumed = consumePasswordReset(result.data.token);
  if (!consumed) return json({ error: 'invalidToken' }, 400);

  getDb()
    .prepare('UPDATE users SET password_hash = ?, updated_at = datetime(\'now\') WHERE id = ?')
    .run(hashPassword(result.data.password), consumed.userId);

  // Every existing session for this user is revoked on password reset.
  getDb().prepare('DELETE FROM sessions WHERE user_id = ?').run(consumed.userId);

  return json({ ok: true });
});
