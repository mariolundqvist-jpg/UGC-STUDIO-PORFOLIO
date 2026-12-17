import { z } from 'zod';

export type FieldErrors = Record<string, string>;

export type ParseResult<T> = { ok: true; data: T } | { ok: false; errors: FieldErrors };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parse<T>(schema: z.ZodType<T>, data: unknown): ParseResult<T> {
  const result = schema.safeParse(data);
  if (result.success) return { ok: true, data: result.data };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path.length ? issue.path.join('.') : '_';
    if (!errors[key]) errors[key] = issue.message;
  }
  return { ok: false, errors };
}

const emailField = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .max(200)
  .regex(EMAIL_RE, 'Enter a valid email address');

const passwordField = z.string().min(8, 'Password must be at least 8 characters').max(200);

export const signupSchema = z.object({
  email: emailField,
  password: passwordField,
  name: z.string().trim().min(1, 'Name is required').max(100),
  role: z.enum(['creator', 'agency']),
  locale: z.enum(['en', 'sv']).optional(),
  agencyName: z.string().trim().max(100).optional(),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required').max(200),
});

export const socialSchema = z.object({
  platform: z.string().trim().min(1).max(40),
  url: z.string().trim().min(1).max(500),
});

export const offeringSchema = z.object({
  kind: z.enum(['service', 'package']),
  title: z.string().trim().min(1, 'Title is required').max(120),
  description: z.string().trim().max(1000).default(''),
  deliverables: z.array(z.string().trim().max(300)).max(25).default([]),
  price: z.number().min(0).max(1_000_000).nullable().default(null),
  currency: z.string().trim().min(3).max(8).default('USD'),
  highlighted: z.boolean().default(false),
});

export const profilePatchSchema = z
  .object({
    displayName: z.string().trim().min(1, 'Name is required').max(100).optional(),
    headline: z.string().trim().max(160).optional(),
    location: z.string().trim().max(120).optional(),
    intro: z.string().trim().max(600).optional(),
    bio: z.string().trim().max(5000).optional(),
    photo: z.string().max(600).optional(),
    languages: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
    niches: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
    socials: z.array(socialSchema).max(10).optional(),
    contactEmail: z
      .string()
      .trim()
      .max(200)
      .refine((v) => v === '' || EMAIL_RE.test(v), 'Enter a valid email address')
      .optional(),
    contactMode: z.enum(['email', 'form']).optional(),
    slug: z
      .string()
      .trim()
      .min(3)
      .max(50)
      .regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers and dashes only')
      .optional(),
    showAiSection: z.boolean().optional(),
    offerings: z.array(offeringSchema).max(30).optional(),
  })
  .strict();

export const mediaPatchSchema = z
  .object({
    title: z.string().trim().min(1).max(160).optional(),
    description: z.string().trim().max(1000).optional(),
    platform: z.string().trim().max(80).optional(),
    campaignCategory: z.string().trim().max(120).optional(),
    section: z.enum(['ugc', 'demo', 'testimonials', 'app', 'ai', 'other']).optional(),
    isPublic: z.boolean().optional(),
    action: z.enum(['up', 'down']).optional(),
  })
  .strict();

export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: emailField,
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
});

export const inviteSchema = z.object({ email: emailField });

export const agencyCreateSchema = z.object({
  displayName: z.string().trim().min(1, 'Name is required').max(100),
  location: z.string().trim().max(120).optional(),
  headline: z.string().trim().max(160).optional(),
});

export const accountPatchSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    locale: z.enum(['en', 'sv']).optional(),
    agencyName: z.string().trim().max(100).nullable().optional(),
    agencyDescription: z.string().trim().max(2000).nullable().optional(),
    agencyWebsite: z
      .string()
      .trim()
      .max(500)
      .nullable()
      .refine((v) => !v || /^https?:\/\//.test(v), 'Must start with http:// or https://')
      .optional(),
    agencyLogo: z.string().max(600).nullable().optional(),
    password: z
      .object({
        current: z.string().min(1, 'Current password is required'),
        next: z.string().min(8, 'New password must be at least 8 characters').max(200),
      })
      .optional(),
  })
  .strict();

export const checkoutSchema = z.object({ profileId: z.string().trim().min(1) });

export const acceptInviteSchema = z.object({ token: z.string().trim().min(1) });
