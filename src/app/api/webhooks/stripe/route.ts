import { NextRequest } from 'next/server';
import { json } from '@/lib/api';
import { getStripe, markStripePaymentSucceeded, paymentMode } from '@/lib/payments';

/**
 * Stripe webhook. Requires STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET.
 * Signature is verified — never processes unsigned payloads.
 */
export async function POST(req: NextRequest) {
  if (paymentMode() === 'demo') {
    return json({ error: 'stripe_not_configured' }, 503);
  }
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return json({ error: 'webhook_secret_missing' }, 503);

  const signature = req.headers.get('stripe-signature');
  if (!signature) return json({ error: 'missing_signature' }, 400);

  const payload = await req.text();
  let event;
  try {
    event = getStripe()!.webhooks.constructEvent(payload, signature, secret);
  } catch (err) {
    console.error('[stripe webhook] signature verification failed', err);
    return json({ error: 'invalid_signature' }, 400);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as { id: string };
    markStripePaymentSucceeded(session.id);
  }
  return json({ received: true });
}
