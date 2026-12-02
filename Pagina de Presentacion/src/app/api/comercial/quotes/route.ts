import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import {
  createQuoteShareToken,
  nextQuoteNumber,
  prepareQuotePayload,
} from "@/lib/commercial/quotes";
import { quoteUpsertSchema } from "@/lib/commercial/schemas-crm";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

export async function GET() {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const { data, error } = await auth.supabase
    .from("quotes")
    .select(
      `
      id,
      quote_number,
      share_token,
      account_id,
      client_user_id,
      opportunity_id,
      items,
      total_usd,
      financing_terms,
      warranty_terms,
      roi_snapshot,
      valid_until,
      status,
      viewed_at,
      created_at,
      updated_at,
      account:accounts (
        id,
        name,
        organization,
        city,
        contact_name,
        contact_phone
      )
    `,
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[comercial/quotes GET]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const quotes = (data ?? []).map((row) => {
    const accountRaw = row.account as
      | Record<string, unknown>
      | Record<string, unknown>[]
      | null;
    const account = Array.isArray(accountRaw)
      ? accountRaw[0] ?? null
      : accountRaw;
    return { ...row, account };
  });

  return NextResponse.json({ quotes });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-quotes:${auth.profile.id}:${ip}`,
    40,
    5 * 60,
  );
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = quoteUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 },
    );
  }

  const prepared = prepareQuotePayload(parsed.data);
  const quote_number = await nextQuoteNumber(auth.supabase);
  const share_token = await createQuoteShareToken();

  const { data, error } = await auth.supabase
    .from("quotes")
    .insert({
      quote_number,
      share_token,
      account_id: parsed.data.account_id,
      opportunity_id: parsed.data.opportunity_id ?? null,
      client_user_id: parsed.data.client_user_id ?? null,
      items: prepared.items,
      total_usd: prepared.total_usd,
      financing_terms: parsed.data.financing_terms || null,
      warranty_terms: parsed.data.warranty_terms || null,
      roi_snapshot: prepared.roi_snapshot,
      valid_until: prepared.valid_until,
      status: parsed.data.status ?? "borrador",
    })
    .select(
      `
      id,
      quote_number,
      share_token,
      account_id,
      client_user_id,
      opportunity_id,
      items,
      total_usd,
      financing_terms,
      warranty_terms,
      roi_snapshot,
      valid_until,
      status,
      viewed_at,
      created_at,
      updated_at
    `,
    )
    .single();

  if (error || !data) {
    console.error("[comercial/quotes POST]", error?.message);
    return NextResponse.json(
      { error: error?.message || "No se pudo crear la cotización." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, quote: data }, { status: 201 });
}
