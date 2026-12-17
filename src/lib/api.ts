import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { UnauthorizedError } from './auth';
import type { FieldErrors } from './validation';

/** Absolute origin of the current request (used for share links & Stripe URLs). */
export async function getOrigin(): Promise<string> {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl) return envUrl.replace(/\/$/, '');
  const h = await headers();
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000';
  const proto = h.get('x-forwarded-proto') || (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

export function json<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

export function validationError(errors: FieldErrors): NextResponse {
  return NextResponse.json({ error: 'validation', errors }, { status: 400 });
}

export function unauthorized(): NextResponse {
  return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
}

export function notFound(): NextResponse {
  return NextResponse.json({ error: 'notFound' }, { status: 404 });
}

export function serverError(err: unknown): NextResponse {
  console.error('[api]', err);
  return NextResponse.json({ error: 'generic' }, { status: 500 });
}

/** Wraps a route handler with consistent error handling. */
export function route<Args extends unknown[]>(
  fn: (...args: Args) => Promise<NextResponse>,
): (...args: Args) => Promise<NextResponse> {
  return async (...args: Args) => {
    try {
      return await fn(...args);
    } catch (err) {
      if (err instanceof UnauthorizedError) return unauthorized();
      return serverError(err);
    }
  };
}
