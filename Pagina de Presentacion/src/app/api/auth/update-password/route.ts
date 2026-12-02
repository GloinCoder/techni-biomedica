import { NextResponse } from "next/server";
import { updatePasswordSchema } from "@/lib/auth/schemas";
import { isSupabaseConfigured } from "@/lib/env";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";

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

  const parsed = updatePasswordSchema.safeParse(body);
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
  const ipLimit = await checkRateLimit(`update-password:ip:${ip}`, 5, 15 * 60);
  if (!ipLimit.allowed) {
    return rateLimitResponse(ipLimit.retryAfterSeconds);
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Sesión inválida o expirada. Solicitá un nuevo enlace." },
      { status: 401 },
    );
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    console.error("[auth/update-password] error:", error.message);
    return NextResponse.json(
      { error: "No pudimos actualizar la contraseña. Probá de nuevo." },
      { status: 400 },
    );
  }

  return NextResponse.json({
    message: "Contraseña actualizada correctamente.",
    redirectTo: "/portal",
  });
}
