import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import { OPPORTUNITY_STAGES } from "@/lib/commercial/crm";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

type Ctx = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  account_id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(200).optional(),
  stage: z.enum(OPPORTUNITY_STAGES).optional(),
  estimated_value_usd: z.number().nonnegative().nullable().optional(),
  notes: z.string().trim().max(4000).nullable().optional(),
  next_followup_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
});

export async function PATCH(request: Request, context: Ctx) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-opps-patch:${auth.profile.id}:${ip}`,
    90,
    5 * 60,
  );
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 },
    );
  }

  const payload: Record<string, unknown> = { ...parsed.data };
  if (payload.notes === "") payload.notes = null;

  const { data, error } = await auth.supabase
    .from("opportunities")
    .update(payload)
    .eq("id", id)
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
    console.error("[comercial/opportunities PATCH]", error?.message);
    return NextResponse.json(
      { error: error?.message || "No se pudo actualizar." },
      { status: 500 },
    );
  }

  const accountRaw = data.account as
    | Record<string, unknown>
    | Record<string, unknown>[]
    | null;
  const account = Array.isArray(accountRaw) ? accountRaw[0] ?? null : accountRaw;

  return NextResponse.json({ ok: true, opportunity: { ...data, account } });
}

export async function DELETE(request: Request, context: Ctx) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-opps-del:${auth.profile.id}:${ip}`,
    30,
    5 * 60,
  );
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const { error } = await auth.supabase
    .from("opportunities")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("[comercial/opportunities DELETE]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
