import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/profile";
import { PUBLIC_EQUIPMENT_LIST_COLUMNS } from "@/lib/equipment/queries";
import { isSupabaseConfigured } from "@/lib/env";
import { quoteRequestSchema } from "@/lib/portal/schemas";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Servicio no disponible." },
      { status: 503 },
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = quoteRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Datos inválidos.",
        code: "VALIDATION_ERROR",
      },
      { status: 400 },
    );
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `quote-request:${user.id}:${ip}`,
    5,
    60 * 60,
  );
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  const supabase = await createClient();
  const uniqueSlugs = [...new Set(parsed.data.equipmentSlugs)];

  const { data: equipmentRows, error: equipmentError } = await supabase
    .from("equipment")
    .select(PUBLIC_EQUIPMENT_LIST_COLUMNS)
    .eq("is_published", true)
    .in("slug", uniqueSlugs);

  if (equipmentError) {
    console.error("[quote-requests]", equipmentError.message);
    return NextResponse.json(
      { error: "No se pudo validar el catálogo." },
      { status: 500 },
    );
  }

  if (!equipmentRows || equipmentRows.length !== uniqueSlugs.length) {
    return NextResponse.json(
      { error: "Uno o más equipos no están disponibles." },
      { status: 400 },
    );
  }

  const items = {
    equipment: equipmentRows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      brand: row.brand,
      specialty: row.specialty,
      modality: row.modality,
    })),
    needsFinancing: parsed.data.needsFinancing,
    needsSiteSurvey: parsed.data.needsSiteSurvey,
  };

  const { data, error } = await supabase
    .from("client_quote_requests")
    .insert({
      user_id: user.id,
      project_name: parsed.data.projectName,
      notes: parsed.data.notes || null,
      status: "pendiente",
      items,
    })
    .select("id, status, created_at")
    .single();

  if (error) {
    console.error("[quote-requests] insert:", error.message);
    return NextResponse.json(
      { error: "No se pudo guardar la solicitud." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, request: data }, { status: 201 });
}
