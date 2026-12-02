import { NextResponse } from "next/server";
import { forgotPasswordSchema } from "@/lib/auth/schemas";
import { getSiteUrl, isSupabaseConfigured } from "@/lib/env";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";

const NEUTRAL_SUCCESS =
  "Si el correo está registrado, te enviamos instrucciones para restablecer tu contraseña.";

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

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    // Misma respuesta neutra ante email inválido (anti-enumeración suave).
    return NextResponse.json({ message: NEUTRAL_SUCCESS });
  }

  const ip = getClientIp(request);
  const ipLimit = await checkRateLimit(`forgot:ip:${ip}`, 3, 30 * 60);
  if (!ipLimit.allowed) {
    return rateLimitResponse(ipLimit.retryAfterSeconds);
  }

  const siteUrl = getSiteUrl();
  const supabase = await createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl}/auth/callback?next=/actualizar-password`,
  });

  if (error) {
    console.error("[auth/forgot-password] error:", error.message);
  }

  return NextResponse.json({ message: NEUTRAL_SUCCESS });
}
