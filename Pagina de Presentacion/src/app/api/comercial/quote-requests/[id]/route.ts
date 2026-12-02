import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import { quoteRequestStatusSchema } from "@/lib/commercial/schemas";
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

  const parsed = quoteRequestStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from("client_quote_requests")
    .update({ status: parsed.data.status })
    .eq("id", id)
    .select("id, status")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, request: data });
}
