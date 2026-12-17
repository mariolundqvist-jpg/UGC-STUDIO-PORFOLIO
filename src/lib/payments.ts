import Stripe from 'stripe';
import { getDb, newId } from './db';
import type { Profile, SessionUser } from './types';

/** One-time price to unlock publishing a portfolio. */
export const PRICE_CENTS = 1298;
export const PRICE_LABEL = '$12.98';

export type PaymentMode = 'demo' | 'stripe';

let stripeClient: Stripe | null = null;

export function paymentMode(): PaymentMode {
  const key = process.env.STRIPE_SECRET_KEY;
  return key && key.startsWith('sk_') ? 'stripe' : 'demo';
}

export function getStripe(): Stripe | null {
  if (paymentMode() === 'demo') return null;
  if (!stripeClient) {
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY!);
  }
  return stripeClient;
}

export function hasEntitlement(profileId: string): boolean {
  return Boolean(
    getDb()
      .prepare("SELECT 1 FROM payments WHERE profile_id = ? AND status = 'succeeded' LIMIT 1")
      .get(profileId),
  );
}

export function recordPayment(input: {
  userId: string;
  profileId: string;
  status: 'pending' | 'succeeded' | 'failed';
  provider: 'demo' | 'stripe';
  providerReference?: string | null;
}): string {
  const id = newId('pay');
  getDb()
    .prepare(
      `INSERT INTO payments (id, user_id, profile_id, amount_cents, currency, status, provider, provider_reference)
       VALUES (?, ?, ?, ?, 'usd', ?, ?, ?)`,
    )
    .run(
      id,
      input.userId,
      input.profileId,
      PRICE_CENTS,
      input.status,
      input.provider,
      input.providerReference ?? null,
    );
  return id;
}

/**
 * Starts checkout for the $12.98 portfolio unlock.
 * - demo mode: records a succeeded test payment, returns { mode: 'demo' }
 * - stripe mode: creates a Stripe Checkout Session, returns { mode: 'stripe', url }
 */
export async function startCheckout(
  user: SessionUser,
  profile: Profile,
  origin: string,
): Promise<{ mode: PaymentMode; url?: string; paymentId?: string }> {
  const mode = paymentMode();
  if (mode === 'demo') {
    const paymentId = recordPayment({
      userId: user.id,
      profileId: profile.id,
      status: 'succeeded',
      provider: 'demo',
      providerReference: 'test_mode',
    });
    return { mode: 'demo', paymentId };
  }

  const stripe = getStripe()!;
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    client_reference_id: user.id,
    customer_email: user.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: PRICE_CENTS,
          product_data: {
            name: `UGC Studio — portfolio unlock (${profile.displayName})`,
            description: 'One-time unlock to publish this portfolio.',
          },
        },
      },
    ],
    metadata: { profileId: profile.id, userId: user.id },
    success_url: `${origin}/dashboard/publish?checkout=success&profile=${profile.id}`,
    cancel_url: `${origin}/dashboard/publish?checkout=cancelled&profile=${profile.id}`,
  });

  const paymentId = recordPayment({
    userId: user.id,
    profileId: profile.id,
    status: 'pending',
    provider: 'stripe',
    providerReference: session.id,
  });

  return { mode: 'stripe', url: session.url ?? undefined, paymentId };
}

/** Webhook helper: mark the payment linked to a Stripe session as succeeded. */
export function markStripePaymentSucceeded(sessionId: string): boolean {
  const row = getDb()
    .prepare("SELECT id FROM payments WHERE provider_reference = ? AND status = 'pending'")
    .get(sessionId) as { id: string } | undefined;
  if (!row) return false;
  getDb().prepare("UPDATE payments SET status = 'succeeded' WHERE id = ?").run(row.id);
  return true;
}
