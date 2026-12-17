import { requireIdentity } from "../../../../../cursor/identity";
import { sql } from "../../../../lib/db";

type Profile = {
  owner_sub: string;
  display_name: string;
  bio: string;
  email: string;
  tiktok: string;
  instagram: string;
  youtube: string;
  website: string;
  updated_at: string;
  created_at: string;
};

async function ensureProfile(sub: string, email: string, name: string) {
  await sql(
    `insert into creator_profiles (owner_sub, display_name, email)
     values ($1, $2, $3)
     on conflict (owner_sub) do nothing`,
    [sub, name || "", email || ""],
  );
}

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  await ensureProfile(identity.sub, identity.email ?? "", identity.name ?? "");
  const rows = await sql<Profile>(
    `select owner_sub, display_name, bio, email, tiktok, instagram, youtube, website,
            updated_at::text, created_at::text
     from creator_profiles where owner_sub = $1`,
    [identity.sub],
  );

  return Response.json(
    { profile: rows[0] ?? null },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function PUT(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const displayName = String(body.displayName ?? body.display_name ?? "").trim();
  const bio = String(body.bio ?? "").trim();
  const email = String(body.email ?? identity.email ?? "").trim();
  const tiktok = String(body.tiktok ?? "").trim();
  const instagram = String(body.instagram ?? "").trim();
  const youtube = String(body.youtube ?? "").trim();
  const website = String(body.website ?? "").trim();

  if (!displayName) {
    return Response.json({ error: "display_name_required" }, { status: 400 });
  }
  if (bio.length > 2000) {
    return Response.json({ error: "bio_too_long" }, { status: 400 });
  }

  await ensureProfile(identity.sub, email, displayName);
  const rows = await sql<Profile>(
    `update creator_profiles
     set display_name = $2,
         bio = $3,
         email = $4,
         tiktok = $5,
         instagram = $6,
         youtube = $7,
         website = $8,
         updated_at = now()
     where owner_sub = $1
     returning owner_sub, display_name, bio, email, tiktok, instagram, youtube, website,
               updated_at::text, created_at::text`,
    [identity.sub, displayName, bio, email, tiktok, instagram, youtube, website],
  );

  return Response.json(
    { profile: rows[0] },
    { headers: { "cache-control": "private, no-store" } },
  );
}
