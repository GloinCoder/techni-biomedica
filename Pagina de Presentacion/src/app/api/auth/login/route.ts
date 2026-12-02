import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/auth/schemas";
import { isSupabaseConfigured } from "@/lib/env";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { getSafeRedirectPath } from "@/lib/security/redirect";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const GENERIC_AUTH_ERROR =
  "Credenciales inválidas o cuenta pendiente de verificación.";

function unauthorized() {
  return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
}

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

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return unauthorized();
  }

  const { identifier, password, next } = parsed.data;
  const ip = getClientIp(request);
  const normalizedIdentifier = identifier.trim().toLowerCase();

  const ipLimit = await checkRateLimit(`login:ip:${ip}`, 5, 15 * 60);
  if (!ipLimit.allowed) {
    return rateLimitResponse(ipLimit.retryAfterSeconds);
  }

  const idLimit = await checkRateLimit(
    `login:id:${normalizedIdentifier}`,
    5,
    15 * 60,
  );
  if (!idLimit.allowed) {
    return rateLimitResponse(idLimit.retryAfterSeconds);
  }

  let email = normalizedIdentifier;

  if (!normalizedIdentifier.includes("@")) {
    try {
      const admin = createAdminClient();
      const { data: profile } = await admin
        .from("profiles")
        .select("email")
        .eq("username", normalizedIdentifier)
        .maybeSingle();

      if (!profile?.email) {
        return unauthorized();
      }

      email = profile.email;
    } catch (error) {
      console.error("[auth/login] Error resolviendo username:", error);
      return unauthorized();
    }
  }

  const supabase = await createClient();
  const { data: signInData, error: signInError } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (signInError || !signInData.user) {
    return unauthorized();
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", signInData.user.id)
    .maybeSingle();

  const role = profile?.role === "admin" ? "admin" : "client";
  const defaultDestination = role === "admin" ? "/comercial" : "/portal";
  let redirectTo = getSafeRedirectPath(next, defaultDestination);

  if (role !== "admin" && redirectTo.startsWith("/comercial")) {
    redirectTo = "/portal";
  }

  if (role === "admin" && redirectTo === "/login") {
    redirectTo = "/comercial";
  }

  return NextResponse.json({ redirectTo, role });
}
