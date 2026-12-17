import { requireIdentity } from "../../../../../cursor/identity";
import { sql } from "../../../../lib/db";

const MAX_VIDEOS_PER_CREATOR = 20;

type VideoRow = {
  id: string;
  title: string;
  description: string;
  external_url: string;
  content_type: string | null;
  has_file: boolean;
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

  const rows = await sql<VideoRow>(
    `select id::text, title, description, external_url, content_type,
            false as has_file, created_at::text
     from creator_videos
     where owner_sub = $1
       and coalesce(external_url, '') <> ''
     order by created_at desc`,
    [identity.sub],
  );

  return Response.json(
    { videos: rows },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  await ensureProfile(identity.sub, identity.email ?? "", identity.name ?? "");

  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("multipart/form-data")) {
    return Response.json(
      { error: "file_uploads_disabled", hint: "link_social_channels" },
      { status: 400 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const title = String(body.title ?? "").trim();
  const description = String(body.description ?? "").trim();
  const externalUrl = String(body.externalUrl ?? body.external_url ?? "").trim();

  if (!title) {
    return Response.json({ error: "title_required" }, { status: 400 });
  }
  if (!externalUrl) {
    return Response.json({ error: "url_required" }, { status: 400 });
  }
  if (!/^https?:\/\//i.test(externalUrl)) {
    return Response.json({ error: "invalid_url" }, { status: 400 });
  }

  const countRows = await sql<{ count: string }>(
    `select count(*)::text as count
     from creator_videos
     where owner_sub = $1`,
    [identity.sub],
  );
  if (Number(countRows[0]?.count ?? 0) >= MAX_VIDEOS_PER_CREATOR) {
    return Response.json({ error: "video_limit_reached" }, { status: 429 });
  }

  const rows = await sql<VideoRow>(
    `insert into creator_videos
       (owner_sub, title, description, external_url, content_type, file_bytes)
     values ($1, $2, $3, $4, null, null)
     returning id::text, title, description, external_url, content_type,
               false as has_file, created_at::text`,
    [identity.sub, title, description, externalUrl],
  );

  return Response.json(
    { video: rows[0] },
    { status: 201, headers: { "cache-control": "private, no-store" } },
  );
}

export async function DELETE(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return Response.json({ error: "id_required" }, { status: 400 });
  }

  const rows = await sql<{ id: string }>(
    `delete from creator_videos
     where id = $1 and owner_sub = $2
     returning id::text`,
    [id, identity.sub],
  );

  if (!rows[0]) {
    return Response.json({ error: "not_found" }, { status: 404 });
  }

  return new Response(null, {
    status: 204,
    headers: { "cache-control": "private, no-store" },
  });
}
