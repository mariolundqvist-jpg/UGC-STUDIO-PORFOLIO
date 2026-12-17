import { requireIdentity } from "../../../../../cursor/identity";
import { sql } from "../../../../lib/db";

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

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
            (file_bytes is not null) as has_file, created_at::text
     from creator_videos
     where owner_sub = $1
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
  let title = "";
  let description = "";
  let externalUrl = "";
  let fileBytes: Buffer | null = null;
  let fileContentType: string | null = null;

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    title = String(form.get("title") ?? "").trim();
    description = String(form.get("description") ?? "").trim();
    externalUrl = String(form.get("externalUrl") ?? form.get("external_url") ?? "").trim();
    const file = form.get("file");
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_UPLOAD_BYTES) {
        return Response.json({ error: "file_too_large" }, { status: 413 });
      }
      if (!file.type.startsWith("video/") && file.type !== "application/octet-stream") {
        return Response.json({ error: "invalid_file_type" }, { status: 400 });
      }
      fileBytes = Buffer.from(await file.arrayBuffer());
      fileContentType = file.type || "video/mp4";
    }
  } else {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return Response.json({ error: "invalid_json" }, { status: 400 });
    }
    title = String(body.title ?? "").trim();
    description = String(body.description ?? "").trim();
    externalUrl = String(body.externalUrl ?? body.external_url ?? "").trim();
  }

  if (!title) {
    return Response.json({ error: "title_required" }, { status: 400 });
  }
  if (!externalUrl && !fileBytes) {
    return Response.json({ error: "video_required" }, { status: 400 });
  }
  if (externalUrl && !/^https?:\/\//i.test(externalUrl)) {
    return Response.json({ error: "invalid_url" }, { status: 400 });
  }

  const rows = await sql<VideoRow>(
    `insert into creator_videos
       (owner_sub, title, description, external_url, content_type, file_bytes)
     values ($1, $2, $3, $4, $5, $6)
     returning id::text, title, description, external_url, content_type,
               (file_bytes is not null) as has_file, created_at::text`,
    [
      identity.sub,
      title,
      description,
      externalUrl,
      fileContentType,
      fileBytes,
    ],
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
