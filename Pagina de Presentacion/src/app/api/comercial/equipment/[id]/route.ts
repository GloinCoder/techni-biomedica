import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import { equipmentUpsertSchema } from "@/lib/commercial/schemas";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const { id } = await context.params;
  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-write:${auth.profile.id}:${ip}`,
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

  const parsed = equipmentUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 },
    );
  }

  const { pricing, ...equipment } = parsed.data;

  const { error } = await auth.supabase
    .from("equipment")
    .update({
      ...equipment,
      specialty: equipment.specialty ?? null,
      modality: equipment.modality || null,
      short_description: equipment.short_description || null,
      brochure_url: equipment.brochure_url || null,
      preinstall_doc_url: equipment.preinstall_doc_url || null,
    })
    .eq("id", id);

  if (error) {
    console.error("[comercial/equipment PATCH]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { error: pricingError } = await auth.supabase
    .from("equipment_pricing")
    .upsert(
      {
        equipment_id: id,
        list_price_usd: pricing.list_price_usd ?? null,
        cost_price_usd: pricing.cost_price_usd ?? null,
        commission_percent: pricing.commission_percent ?? null,
        default_financing_notes: pricing.default_financing_notes || null,
      },
      { onConflict: "equipment_id" },
    );

  if (pricingError) {
    console.error("[comercial/equipment pricing]", pricingError.message);
    return NextResponse.json(
      { error: "Equipo actualizado, pero falló el guardado de precios." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, id });
}

export async function DELETE(request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const { id } = await context.params;
  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-write:${auth.profile.id}:${ip}`,
    60,
    5 * 60,
  );
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const { error } = await auth.supabase.from("equipment").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
