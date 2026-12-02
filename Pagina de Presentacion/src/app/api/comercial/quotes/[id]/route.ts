import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import { prepareQuotePayload } from "@/lib/commercial/quotes";
import {
  quoteStatusSchema,
  quoteUpsertSchema,
} from "@/lib/commercial/schemas-crm";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

type Ctx = { params: Promise<{ id: string }> };

const SELECT = `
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
`;

export async function GET(_request: Request, context: Ctx) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const { id } = await context.params;
  const { data, error } = await auth.supabase
    .from("quotes")
    .select(SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[comercial/quotes GET id]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "No encontrada." }, { status: 404 });
  }

  const accountRaw = data.account as
    | Record<string, unknown>
    | Record<string, unknown>[]
    | null;
  const account = Array.isArray(accountRaw) ? accountRaw[0] ?? null : accountRaw;

  return NextResponse.json({ quote: { ...data, account } });
}

export async function PATCH(request: Request, context: Ctx) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const { id } = await context.params;
  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-quotes-patch:${auth.profile.id}:${ip}`,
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

  const statusOnly = quoteStatusSchema.safeParse(body);
  if (
    statusOnly.success &&
    body &&
    typeof body === "object" &&
    Object.keys(body as object).length === 1
  ) {
    const { data, error } = await auth.supabase
      .from("quotes")
      .update({ status: statusOnly.data.status })
      .eq("id", id)
      .select(SELECT)
      .single();

    if (error || !data) {
      console.error("[comercial/quotes PATCH status]", error?.message);
      return NextResponse.json(
        { error: error?.message || "No se pudo actualizar." },
        { status: 500 },
      );
    }

    const accountRaw = data.account as
      | Record<string, unknown>
      | Record<string, unknown>[]
      | null;
    const account = Array.isArray(accountRaw)
      ? accountRaw[0] ?? null
      : accountRaw;
    return NextResponse.json({ ok: true, quote: { ...data, account } });
  }

  const parsed = quoteUpsertSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 },
    );
  }

  const payload: Record<string, unknown> = {};
  if (parsed.data.account_id) payload.account_id = parsed.data.account_id;
  if ("opportunity_id" in parsed.data)
    payload.opportunity_id = parsed.data.opportunity_id ?? null;
  if ("client_user_id" in parsed.data)
    payload.client_user_id = parsed.data.client_user_id ?? null;
  if ("financing_terms" in parsed.data)
    payload.financing_terms = parsed.data.financing_terms || null;
  if ("warranty_terms" in parsed.data)
    payload.warranty_terms = parsed.data.warranty_terms || null;
  if (parsed.data.status) payload.status = parsed.data.status;

  if (parsed.data.items) {
    const prepared = prepareQuotePayload({
      items: parsed.data.items,
      roi_snapshot: parsed.data.roi_snapshot,
      attach_roi: parsed.data.attach_roi,
      valid_until: parsed.data.valid_until,
    });
    payload.items = prepared.items;
    payload.total_usd = prepared.total_usd;
    payload.roi_snapshot = prepared.roi_snapshot;
    payload.valid_until = prepared.valid_until;
  } else {
    if ("valid_until" in parsed.data)
      payload.valid_until = parsed.data.valid_until || null;
    if ("attach_roi" in parsed.data || "roi_snapshot" in parsed.data) {
      payload.roi_snapshot =
        parsed.data.attach_roi && parsed.data.roi_snapshot
          ? parsed.data.roi_snapshot
          : {};
    }
  }

  const { data, error } = await auth.supabase
    .from("quotes")
    .update(payload)
    .eq("id", id)
    .select(SELECT)
    .single();

  if (error || !data) {
    console.error("[comercial/quotes PATCH]", error?.message);
    return NextResponse.json(
      { error: error?.message || "No se pudo actualizar." },
      { status: 500 },
    );
  }

  const accountRaw = data.account as
    | Record<string, unknown>
    | Record<string, unknown>[]
    | null;
  const account = Array.isArray(accountRaw) ? accountRaw[0] ?? null : accountRaw;

  return NextResponse.json({ ok: true, quote: { ...data, account } });
}

export async function DELETE(request: Request, context: Ctx) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const { id } = await context.params;
  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-quotes-del:${auth.profile.id}:${ip}`,
    30,
    5 * 60,
  );
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const { error } = await auth.supabase.from("quotes").delete().eq("id", id);
  if (error) {
    console.error("[comercial/quotes DELETE]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
