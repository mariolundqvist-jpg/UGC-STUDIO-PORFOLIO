import { requireIdentity } from "../../../../../../../cursor/identity";
import { sql } from "../../../../../../lib/db";

type FileRow = {
  content_type: string | null;
  file_bytes: Buffer | Uint8Array | null;
};

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const { id } = await context.params;
  const rows = await sql<FileRow>(
    `select content_type, file_bytes
     from creator_videos
     where id = $1 and owner_sub = $2`,
    [id, identity.sub],
  );

  const row = rows[0];
  if (!row?.file_bytes) {
    return Response.json({ error: "not_found" }, { status: 404 });
  }

  const bytes =
    row.file_bytes instanceof Buffer
      ? row.file_bytes
      : Buffer.from(row.file_bytes);

  return new Response(bytes, {
    headers: {
      "content-type": row.content_type || "video/mp4",
      "cache-control": "private, no-store",
      "content-length": String(bytes.length),
    },
  });
}
