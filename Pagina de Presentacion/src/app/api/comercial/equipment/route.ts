import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import { equipmentUpsertSchema } from "@/lib/commercial/schemas";
import { listCatalogAdmin } from "@/lib/commercial/queries";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

export async function GET() {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const rows = await listCatalogAdmin(auth.supabase);
  return NextResponse.json({ equipment: rows });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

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

  const { data: created, error } = await auth.supabase
    .from("equipment")
    .insert({
      ...equipment,
      specialty: equipment.specialty ?? null,
      modality: equipment.modality || null,
      short_description: equipment.short_description || null,
      brochure_url: equipment.brochure_url || null,
      preinstall_doc_url: equipment.preinstall_doc_url || null,
    })
    .select("id, slug")
    .single();

  if (error || !created) {
    console.error("[comercial/equipment POST]", error?.message);
    return NextResponse.json(
      { error: error?.message || "No se pudo crear el equipo." },
      { status: 500 },
    );
  }

  const { error: pricingError } = await auth.supabase
    .from("equipment_pricing")
    .upsert(
      {
        equipment_id: created.id,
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
      { error: "Equipo creado, pero falló el guardado de precios." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, id: created.id, slug: created.slug }, { status: 201 });
}
