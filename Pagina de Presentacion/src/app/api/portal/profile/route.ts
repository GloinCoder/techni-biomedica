import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/profile";
import { isSupabaseConfigured } from "@/lib/env";
import { profileUpdateSchema } from "@/lib/portal/schemas";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(request: Request) {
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

  const parsed = profileUpdateSchema.safeParse(body);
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
  const limit = await checkRateLimit(`profile-patch:${user.id}:${ip}`, 20, 60 * 60);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  // Anti-escalada: solo estos campos. Nunca role / username / email.
  const payload = {
    full_name: parsed.data.fullName,
    organization: parsed.data.organization,
    segment: parsed.data.segment,
    phone: parsed.data.phone || null,
  };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update(payload)
    .eq("id", user.id)
    .select("id, full_name, organization, segment, phone")
    .single();

  if (error) {
    console.error("[portal/profile]", error.message);
    return NextResponse.json(
      { error: "No se pudo actualizar el perfil." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    profile: {
      id: data.id,
      fullName: data.full_name,
      organization: data.organization,
      segment: data.segment,
      phone: data.phone,
    },
  });
}
