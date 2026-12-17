import { NextRequest } from 'next/server';
import { json, route, validationError } from '@/lib/api';
import { createPasswordReset } from '@/lib/passwordReset';
import { parse } from '@/lib/validation';
import { z } from 'zod';

const forgotSchema = z.object({ email: z.string().trim().min(1).max(200) });

/**
 * Creates a password reset token. Email delivery is not configured in this
 * MVP, so the reset link is returned for the UI to display (clearly labeled)
 * — same honest pattern as agency invites.
 */
export const POST = route(async (req: NextRequest) => {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return validationError({ _: 'Invalid JSON body' });
  }
  const result = parse(forgotSchema, body);
  if (!result.ok) return validationError(result.errors);

  const reset = createPasswordReset(result.data.email);
  // Always 200 — never reveal whether the email exists.
  return json({ ok: true, resetUrl: reset ? `/reset/${reset.token}` : null });
});
