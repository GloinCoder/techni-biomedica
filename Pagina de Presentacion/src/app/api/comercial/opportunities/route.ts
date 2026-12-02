import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import { opportunitySchema } from "@/lib/commercial/schemas-crm";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

export async function GET() {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const { data, error } = await auth.supabase
    .from("opportunities")
    .select(
      `
      id,
      account_id,
      title,
      stage,
      estimated_value_usd,
      notes,
      next_followup_date,
      created_at,
      updated_at,
      account:accounts (
        id,
        name,
        segment,
        organization,
        city,
        contact_name,
        contact_phone
      )
    `,
    )
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("[comercial/opportunities GET]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const opportunities = (data ?? []).map((row) => {
    const accountRaw = row.account as
      | Record<string, unknown>
      | Record<string, unknown>[]
      | null;
    const account = Array.isArray(accountRaw)
      ? accountRaw[0] ?? null
      : accountRaw;
    return { ...row, account };
  });

  return NextResponse.json({ opportunities });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-opps:${auth.profile.id}:${ip}`,
    60,
    5 * 60,
  );
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = opportunitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 },
    );
  }

  const { data, error } = await auth.supabase
    .from("opportunities")
    .insert({
      account_id: parsed.data.account_id,
      title: parsed.data.title,
      stage: parsed.data.stage ?? "prospecto",
      estimated_value_usd: parsed.data.estimated_value_usd ?? null,
      notes: parsed.data.notes || null,
      next_followup_date: parsed.data.next_followup_date || null,
      owner_admin_id: auth.profile.id,
    })
    .select(
      `
      id,
      account_id,
      title,
      stage,
      estimated_value_usd,
      notes,
      next_followup_date,
      created_at,
      updated_at,
      account:accounts (
        id,
        name,
        segment,
        organization,
        city,
        contact_name,
        contact_phone
      )
    `,
    )
    .single();

  if (error || !data) {
    console.error("[comercial/opportunities POST]", error?.message);
    return NextResponse.json(
      { error: error?.message || "No se pudo crear la oportunidad." },
      { status: 500 },
    );
  }

  const accountRaw = data.account as
    | Record<string, unknown>
    | Record<string, unknown>[]
    | null;
  const account = Array.isArray(accountRaw) ? accountRaw[0] ?? null : accountRaw;

  return NextResponse.json(
    { ok: true, opportunity: { ...data, account } },
    { status: 201 },
  );
}
