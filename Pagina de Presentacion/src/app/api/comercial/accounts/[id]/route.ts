import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import { accountSchema } from "@/lib/commercial/schemas-crm";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-accounts-patch:${auth.profile.id}:${ip}`,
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

  const parsed = accountSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 },
    );
  }

  const payload: Record<string, unknown> = { ...parsed.data };
  for (const key of Object.keys(payload)) {
    if (payload[key] === "") payload[key] = null;
  }

  const { data, error } = await auth.supabase
    .from("accounts")
    .update(payload)
    .eq("id", id)
    .select(
      "id, name, segment, organization, city, contact_name, contact_email, contact_phone, notes, created_at, updated_at",
    )
    .single();

  if (error || !data) {
    console.error("[comercial/accounts PATCH]", error?.message);
    return NextResponse.json(
      { error: error?.message || "No se pudo actualizar." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, account: data });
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
    `comercial-accounts-del:${auth.profile.id}:${ip}`,
    30,
    5 * 60,
  );
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const { error } = await auth.supabase.from("accounts").delete().eq("id", id);
  if (error) {
    console.error("[comercial/accounts DELETE]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
