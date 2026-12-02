import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createShareToken,
  sumQuoteItems,
  type QuoteItem,
  type QuoteRoiSnapshot,
  type QuoteStatus,
} from "@/lib/commercial/crm";

export const PUBLIC_QUOTE_SELECT = `
  id,
  quote_number,
  share_token,
  items,
  total_usd,
  financing_terms,
  warranty_terms,
  roi_snapshot,
  valid_until,
  status,
  created_at,
  viewed_at,
  account:accounts (
    name,
    organization,
    city,
    contact_name
  )
`;

export type PublicQuoteAccount = {
  name: string;
  organization: string | null;
  city: string | null;
  contact_name: string | null;
};

export type PublicQuote = {
  id: string;
  quote_number: string;
  share_token: string;
  items: QuoteItem[];
  total_usd: number | null;
  financing_terms: string | null;
  warranty_terms: string | null;
  roi_snapshot: QuoteRoiSnapshot | Record<string, never> | null;
  valid_until: string | null;
  status: string;
  created_at: string;
  viewed_at: string | null;
  account: PublicQuoteAccount | null;
};

export type AdminQuoteRow = {
  id: string;
  quote_number: string;
  share_token: string;
  account_id: string | null;
  client_user_id: string | null;
  opportunity_id: string | null;
  items: QuoteItem[];
  total_usd: number | null;
  financing_terms: string | null;
  warranty_terms: string | null;
  roi_snapshot: QuoteRoiSnapshot | Record<string, never> | null;
  valid_until: string | null;
  status: QuoteStatus | string;
  viewed_at: string | null;
  created_at: string;
  updated_at: string;
  account?: {
    id: string;
    name: string;
    organization: string | null;
    city: string | null;
    contact_name: string | null;
    contact_phone: string | null;
  } | null;
};

function normalizeItems(raw: unknown): QuoteItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item, index) => {
    const row = (item ?? {}) as Record<string, unknown>;
    return {
      id: String(row.id ?? `item-${index + 1}`),
      name: String(row.name ?? "Ítem"),
      description: row.description ? String(row.description) : undefined,
      quantity: Number(row.quantity ?? 1),
      unit_price_usd: Number(row.unit_price_usd ?? 0),
      is_optional: Boolean(row.is_optional),
      equipment_id: (row.equipment_id as string | null | undefined) ?? null,
      equipment_slug: (row.equipment_slug as string | null | undefined) ?? null,
    };
  });
}

export function defaultValidUntil(days = 15): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function nextQuoteNumber(
  supabase: SupabaseClient,
): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `TB-${year}-`;
  const { data, error } = await supabase
    .from("quotes")
    .select("quote_number")
    .like("quote_number", `${prefix}%`)
    .order("quote_number", { ascending: false })
    .limit(20);

  if (error) {
    console.error("[quotes/nextQuoteNumber]", error.message);
  }

  let max = 0;
  for (const row of data ?? []) {
    const match = String(row.quote_number).match(/TB-\d{4}-(\d+)$/i);
    if (match) max = Math.max(max, Number(match[1]));
  }

  return `${prefix}${String(max + 1).padStart(3, "0")}`;
}

export function computeQuoteTotal(items: QuoteItem[]): number {
  return sumQuoteItems(items, false);
}

export function prepareQuotePayload(input: {
  items: QuoteItem[];
  roi_snapshot?: QuoteRoiSnapshot | null;
  attach_roi?: boolean;
  valid_until?: string | null;
}) {
  const items = normalizeItems(input.items);
  const total_usd = computeQuoteTotal(items);
  const roi_snapshot =
    input.attach_roi && input.roi_snapshot ? input.roi_snapshot : {};
  const valid_until = input.valid_until || defaultValidUntil(15);
  return { items, total_usd, roi_snapshot, valid_until };
}

export async function getPublicQuoteByToken(
  token: string,
): Promise<PublicQuote | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("quotes")
    .select(PUBLIC_QUOTE_SELECT)
    .eq("share_token", token)
    .maybeSingle();

  if (error || !data) {
    if (error) console.error("[quotes/public]", error.message);
    return null;
  }

  // Borradores nunca son públicos: el cliente solo ve lo que el comercial envió.
  const status = String(data.status || "");
  if (status === "borrador" || status === "draft") {
    return null;
  }

  const accountRaw = data.account as PublicQuoteAccount | PublicQuoteAccount[] | null;
  const account = Array.isArray(accountRaw) ? accountRaw[0] ?? null : accountRaw;

  return {
    id: data.id,
    quote_number: data.quote_number,
    share_token: data.share_token,
    items: normalizeItems(data.items),
    total_usd: data.total_usd,
    financing_terms: data.financing_terms,
    warranty_terms: data.warranty_terms,
    roi_snapshot: (data.roi_snapshot ?? {}) as QuoteRoiSnapshot | Record<string, never>,
    valid_until: data.valid_until,
    status: data.status,
    created_at: data.created_at,
    viewed_at: data.viewed_at,
    account,
  };
}

export async function markQuoteViewedIfNeeded(
  token: string,
  isAdmin: boolean,
): Promise<void> {
  if (isAdmin) return;
  const admin = createAdminClient();
  const { data } = await admin
    .from("quotes")
    .select("id, viewed_at, status")
    .eq("share_token", token)
    .maybeSingle();

  if (!data) return;

  const patch: Record<string, unknown> = {};
  if (!data.viewed_at) patch.viewed_at = new Date().toISOString();
  if (data.status === "enviado") patch.status = "visto";
  if (!Object.keys(patch).length) return;

  const { error } = await admin.from("quotes").update(patch).eq("id", data.id);
  if (error) console.error("[quotes/markViewed]", error.message);
}

export async function createQuoteShareToken(): Promise<string> {
  return createShareToken();
}

export function hasRoiSnapshot(
  value: unknown,
): value is QuoteRoiSnapshot {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return typeof row.equipmentPriceUsd === "number";
}
