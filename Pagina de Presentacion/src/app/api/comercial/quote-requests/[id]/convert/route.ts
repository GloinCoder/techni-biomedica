import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import { extractEquipmentFromItems } from "@/lib/commercial/queries";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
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

  const { data: quoteRequest, error } = await auth.supabase
    .from("client_quote_requests")
    .select("id, user_id, project_name, notes, items, status")
    .eq("id", id)
    .maybeSingle();

  if (error || !quoteRequest) {
    return NextResponse.json({ error: "Solicitud no encontrada." }, { status: 404 });
  }

  const { data: profile } = await auth.supabase
    .from("profiles")
    .select("id, full_name, organization, segment, phone, email")
    .eq("id", quoteRequest.user_id)
    .maybeSingle();

  if (!profile) {
    return NextResponse.json(
      { error: "Perfil del cliente no encontrado." },
      { status: 404 },
    );
  }

  const accountName =
    profile.organization?.trim() ||
    profile.full_name?.trim() ||
    profile.email ||
    "Cuenta sin nombre";

  let accountId: string | null = null;

  const { data: byEmail } = await auth.supabase
    .from("accounts")
    .select("id")
    .eq("contact_email", profile.email)
    .limit(1)
    .maybeSingle();

  let matchedId = byEmail?.id ?? null;
  if (!matchedId && profile.organization) {
    const { data: byName } = await auth.supabase
      .from("accounts")
      .select("id")
      .ilike("name", profile.organization)
      .limit(1)
      .maybeSingle();
    matchedId = byName?.id ?? null;
  }

  if (matchedId) {
    accountId = matchedId;
  } else {
    const { data: createdAccount, error: accountError } = await auth.supabase
      .from("accounts")
      .insert({
        name: accountName,
        segment: profile.segment,
        organization: profile.organization,
        contact_name: profile.full_name,
        contact_email: profile.email,
        contact_phone: profile.phone,
        notes: `Creado desde solicitud ${quoteRequest.id}`,
        owner_admin_id: auth.profile.id,
      })
      .select("id")
      .single();

    if (accountError || !createdAccount) {
      return NextResponse.json(
        { error: accountError?.message || "No se pudo crear la cuenta." },
        { status: 500 },
      );
    }
    accountId = createdAccount.id;
  }

  const equipmentLines = extractEquipmentFromItems(quoteRequest.items);
  const slugs = equipmentLines
    .map((item) => item.slug)
    .filter((slug): slug is string => Boolean(slug));
  const ids = equipmentLines
    .map((item) => item.id)
    .filter((value): value is string => Boolean(value));

  let estimated = 0;
  if (slugs.length || ids.length) {
    let pricingQuery = auth.supabase
      .from("equipment")
      .select("id, slug, equipment_pricing(list_price_usd)");
    if (ids.length) {
      pricingQuery = pricingQuery.in("id", ids);
    } else {
      pricingQuery = pricingQuery.in("slug", slugs);
    }
    const { data: priced } = await pricingQuery;
    for (const row of priced ?? []) {
      const pricingRaw = row.equipment_pricing;
      const pricing = Array.isArray(pricingRaw) ? pricingRaw[0] : pricingRaw;
      estimated += Number(pricing?.list_price_usd ?? 0);
    }
  }

  const title =
    quoteRequest.project_name?.trim() ||
    `Oportunidad · ${accountName}`;

  const { data: opportunity, error: oppError } = await auth.supabase
    .from("opportunities")
    .insert({
      account_id: accountId,
      title,
      stage: "contactado",
      estimated_value_usd: estimated || null,
      notes: [
        quoteRequest.notes,
        `Origen: solicitud ${quoteRequest.id}`,
        equipmentLines.map((item) => item.name).filter(Boolean).join(", "),
      ]
        .filter(Boolean)
        .join("\n"),
      owner_admin_id: auth.profile.id,
    })
    .select("id, title, stage, estimated_value_usd")
    .single();

  if (oppError || !opportunity) {
    return NextResponse.json(
      { error: oppError?.message || "No se pudo crear la oportunidad." },
      { status: 500 },
    );
  }

  await auth.supabase
    .from("client_quote_requests")
    .update({ status: "en_revision" })
    .eq("id", quoteRequest.id);

  return NextResponse.json({
    ok: true,
    accountId,
    opportunity,
  });
}
