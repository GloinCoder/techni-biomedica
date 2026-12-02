import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/auth/schemas";
import { getSiteUrl, isSupabaseConfigured } from "@/lib/env";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";

const NEUTRAL_SUCCESS =
  "Si los datos son válidos, te enviamos un correo para confirmar tu cuenta. Revisá tu casilla (y spam).";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Autenticación no configurada en este entorno." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Revisá los datos del formulario.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const ip = getClientIp(request);
  const ipLimit = await checkRateLimit(`register:ip:${ip}`, 3, 60 * 60);
  if (!ipLimit.allowed) {
    return rateLimitResponse(ipLimit.retryAfterSeconds);
  }

  const { fullName, organization, segment, phone, email, password } =
    parsed.data;
  const siteUrl = getSiteUrl();
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback?next=/portal`,
      data: {
        full_name: fullName,
        organization,
        segment,
        phone: phone || null,
      },
    },
  });

  if (error) {
    // Anti-enumeración: no revelar si el email ya existe.
    console.error("[auth/register] signUp error:", error.message);
  }

  return NextResponse.json({ message: NEUTRAL_SUCCESS });
}
