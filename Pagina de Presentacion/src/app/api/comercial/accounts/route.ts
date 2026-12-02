import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import { accountSchema } from "@/lib/commercial/schemas-crm";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

export async function GET() {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const { data, error } = await auth.supabase
    .from("accounts")
    .select(
      "id, name, segment, organization, city, contact_name, contact_email, contact_phone, notes, created_at, updated_at",
    )
    .order("name", { ascending: true });

  if (error) {
    console.error("[comercial/accounts GET]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ accounts: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-accounts:${auth.profile.id}:${ip}`,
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

  const parsed = accountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 },
    );
  }

  const payload = {
    ...parsed.data,
    segment: parsed.data.segment ?? null,
    organization: parsed.data.organization || null,
    city: parsed.data.city || null,
    contact_name: parsed.data.contact_name || null,
    contact_email: parsed.data.contact_email || null,
    contact_phone: parsed.data.contact_phone || null,
    notes: parsed.data.notes || null,
    owner_admin_id: auth.profile.id,
  };

  const { data, error } = await auth.supabase
    .from("accounts")
    .insert(payload)
    .select(
      "id, name, segment, organization, city, contact_name, contact_email, contact_phone, notes, created_at, updated_at",
    )
    .single();

  if (error || !data) {
    console.error("[comercial/accounts POST]", error?.message);
    return NextResponse.json(
      { error: error?.message || "No se pudo crear la cuenta." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, account: data }, { status: 201 });
}
