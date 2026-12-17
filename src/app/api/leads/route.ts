import { sql } from "../../../lib/db";

const ROLES = new Set(["brand", "creator"]);
const PLANS = new Set(["base", "growth", "scale"]);
const BILLINGS = new Set(["monthly", "yearly"]);

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const role = String(body.role ?? "").trim();
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const company = String(body.company ?? "").trim();
  const market = String(body.market ?? "").trim();
  const message = String(body.message ?? "").trim();
  const planRaw = String(body.plan ?? "").trim();
  const billingRaw = String(body.billing ?? "").trim();
  const plan = planRaw && PLANS.has(planRaw) ? planRaw : null;
  const billing = billingRaw && BILLINGS.has(billingRaw) ? billingRaw : null;

  if (!ROLES.has(role) || !name || !email || !company || !market) {
    return Response.json({ error: "missing_fields" }, { status: 400 });
  }
  if (!email.includes("@")) {
    return Response.json({ error: "invalid_email" }, { status: 400 });
  }

  const rows = await sql<{ id: string }>(
    `insert into leads (role, name, email, company, market, message, plan, billing)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     returning id`,
    [role, name, email, company, market, message, plan, billing],
  );

  return Response.json(
    { ok: true, id: rows[0]?.id },
    { headers: { "cache-control": "no-store" } },
  );
}
