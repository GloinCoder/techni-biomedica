import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import {
  estimateCommissionUsd,
  estimateMarginUsd,
} from "@/lib/commercial/roi-engine";

export type DashboardKpis = {
  publishedEquipment: number;
  totalEquipment: number;
  pendingRequests: number;
  pipelineUsd: number;
  followUpsDue: number;
};

export type QuoteRequestAdminRow = {
  id: string;
  project_name: string | null;
  notes: string | null;
  status: string;
  items: unknown;
  created_at: string;
  user_id: string;
  profile: {
    full_name: string | null;
    organization: string | null;
    segment: string | null;
    phone: string | null;
    email: string | null;
  } | null;
};

export type CatalogAdminRow = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  specialty: string | null;
  modality: string | null;
  is_published: boolean;
  is_featured: boolean;
  short_description: string | null;
  highlights: string[];
  technical_specs: Record<string, string>;
  room_requirements: Record<string, string>;
  image_urls: string[];
  brochure_url: string | null;
  preinstall_doc_url: string | null;
  list_price_usd: number | null;
  cost_price_usd: number | null;
  commission_percent: number | null;
  default_financing_notes: string | null;
  margin_usd: number;
  commission_usd: number;
};

const CLOSED_STAGES = new Set([
  "ganada",
  "perdida",
  "cerrada",
  "archivada",
  "ganado",
  "perdido",
]);

function todayIsoDate(): string {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export type FollowupAlert = {
  id: string;
  title: string;
  stage: string;
  next_followup_date: string;
  account_name: string | null;
  tone: "overdue" | "today";
};

export type ViewedQuoteAlert = {
  id: string;
  quote_number: string;
  viewed_at: string;
  status: string;
  share_token: string;
  account_name: string | null;
};

export async function listFollowupsDue(
  supabase: SupabaseClient,
): Promise<FollowupAlert[]> {
  const today = todayIsoDate();
  const { data, error } = await supabase
    .from("opportunities")
    .select(
      `
      id,
      title,
      stage,
      next_followup_date,
      account:accounts ( name )
    `,
    )
    .not("next_followup_date", "is", null)
    .lte("next_followup_date", today)
    .neq("stage", "ganado")
    .neq("stage", "perdido")
    .order("next_followup_date", { ascending: true })
    .limit(20);

  if (error || !data) {
    if (error) console.error("[dashboard/followups]", error.message);
    return [];
  }

  return data.map((row) => {
    const accountRaw = row.account as
      | { name: string }
      | { name: string }[]
      | null;
    const account = Array.isArray(accountRaw) ? accountRaw[0] : accountRaw;
    const date = String(row.next_followup_date);
    return {
      id: row.id,
      title: row.title,
      stage: row.stage,
      next_followup_date: date,
      account_name: account?.name ?? null,
      tone: date < today ? ("overdue" as const) : ("today" as const),
    };
  });
}

export async function listRecentlyViewedQuotes(
  supabase: SupabaseClient,
  limit = 6,
): Promise<ViewedQuoteAlert[]> {
  const { data, error } = await supabase
    .from("quotes")
    .select(
      `
      id,
      quote_number,
      viewed_at,
      status,
      share_token,
      account:accounts ( name )
    `,
    )
    .not("viewed_at", "is", null)
    .order("viewed_at", { ascending: false })
    .limit(limit);

  if (error || !data) {
    if (error) console.error("[dashboard/viewedQuotes]", error.message);
    return [];
  }

  return data.map((row) => {
    const accountRaw = row.account as
      | { name: string }
      | { name: string }[]
      | null;
    const account = Array.isArray(accountRaw) ? accountRaw[0] : accountRaw;
    return {
      id: row.id,
      quote_number: row.quote_number,
      viewed_at: row.viewed_at as string,
      status: row.status,
      share_token: row.share_token,
      account_name: account?.name ?? null,
    };
  });
}

export async function getDashboardKpis(
  supabase: SupabaseClient,
): Promise<DashboardKpis> {
  const [published, total, pending, opportunities, followups] =
    await Promise.all([
      supabase
        .from("equipment")
        .select("id", { count: "exact", head: true })
        .eq("is_published", true),
      supabase.from("equipment").select("id", { count: "exact", head: true }),
      supabase
        .from("client_quote_requests")
        .select("id", { count: "exact", head: true })
        .in("status", ["pendiente", "submitted"]),
      supabase
        .from("opportunities")
        .select("estimated_value_usd, stage, next_followup_date"),
      listFollowupsDue(supabase),
    ]);

  const openOpps = (opportunities.data ?? []).filter(
    (row) => !CLOSED_STAGES.has(String(row.stage ?? "").toLowerCase()),
  );
  const pipelineUsd = openOpps.reduce(
    (sum, row) => sum + Number(row.estimated_value_usd ?? 0),
    0,
  );

  return {
    publishedEquipment: published.count ?? 0,
    totalEquipment: total.count ?? 0,
    pendingRequests: pending.count ?? 0,
    pipelineUsd,
    followUpsDue: followups.length,
  };
}

export async function listPendingRequestCount(
  supabase: SupabaseClient,
): Promise<number> {
  const { count } = await supabase
    .from("client_quote_requests")
    .select("id", { count: "exact", head: true })
    .in("status", ["pendiente", "submitted"]);
  return count ?? 0;
}

export async function listRecentQuoteRequests(
  supabase: SupabaseClient,
  limit = 5,
): Promise<QuoteRequestAdminRow[]> {
  const { data, error } = await supabase
    .from("client_quote_requests")
    .select("id, project_name, notes, status, items, created_at, user_id")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data?.length) return [];

  const userIds = [...new Set(data.map((row) => row.user_id))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, organization, segment, phone, email")
    .in("id", userIds);

  const byId = new Map((profiles ?? []).map((p) => [p.id, p]));

  return data.map((row) => ({
    ...row,
    profile: byId.get(row.user_id)
      ? {
          full_name: byId.get(row.user_id)!.full_name,
          organization: byId.get(row.user_id)!.organization,
          segment: byId.get(row.user_id)!.segment,
          phone: byId.get(row.user_id)!.phone,
          email: byId.get(row.user_id)!.email,
        }
      : null,
  }));
}

export async function listQuoteRequestsAdmin(
  supabase: SupabaseClient,
  status?: string,
): Promise<QuoteRequestAdminRow[]> {
  let query = supabase
    .from("client_quote_requests")
    .select("id, project_name, notes, status, items, created_at, user_id")
    .order("created_at", { ascending: false });

  if (status && status !== "todas") {
    if (status === "pendiente") {
      query = query.in("status", ["pendiente", "submitted"]);
    } else {
      query = query.eq("status", status);
    }
  }

  const { data, error } = await query;
  if (error || !data?.length) return [];

  const userIds = [...new Set(data.map((row) => row.user_id))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, organization, segment, phone, email")
    .in("id", userIds);
  const byId = new Map((profiles ?? []).map((p) => [p.id, p]));

  return data.map((row) => ({
    ...row,
    profile: byId.get(row.user_id)
      ? {
          full_name: byId.get(row.user_id)!.full_name,
          organization: byId.get(row.user_id)!.organization,
          segment: byId.get(row.user_id)!.segment,
          phone: byId.get(row.user_id)!.phone,
          email: byId.get(row.user_id)!.email,
        }
      : null,
  }));
}

export async function listCatalogAdmin(
  supabase: SupabaseClient,
): Promise<CatalogAdminRow[]> {
  const { data, error } = await supabase
    .from("equipment")
    .select(
      "id, slug, name, brand, specialty, modality, is_published, is_featured, short_description, highlights, technical_specs, room_requirements, image_urls, brochure_url, preinstall_doc_url, equipment_pricing(list_price_usd, cost_price_usd, commission_percent, default_financing_notes)",
    )
    .order("name", { ascending: true });

  if (error) {
    console.error("[comercial] listCatalogAdmin:", error.message);
    return [];
  }

  return (data ?? []).map((row) => {
    const pricingRaw = row.equipment_pricing;
    const pricing = Array.isArray(pricingRaw) ? pricingRaw[0] : pricingRaw;
    const list = pricing?.list_price_usd != null ? Number(pricing.list_price_usd) : null;
    const cost = pricing?.cost_price_usd != null ? Number(pricing.cost_price_usd) : null;
    const commission =
      pricing?.commission_percent != null ? Number(pricing.commission_percent) : null;

    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      brand: row.brand,
      specialty: row.specialty,
      modality: row.modality,
      is_published: row.is_published,
      is_featured: row.is_featured,
      short_description: row.short_description,
      highlights: Array.isArray(row.highlights)
        ? row.highlights.filter((item): item is string => typeof item === "string")
        : [],
      technical_specs:
        row.technical_specs && typeof row.technical_specs === "object"
          ? Object.fromEntries(
              Object.entries(row.technical_specs as Record<string, unknown>).filter(
                (entry): entry is [string, string] => typeof entry[1] === "string",
              ),
            )
          : {},
      room_requirements:
        row.room_requirements && typeof row.room_requirements === "object"
          ? Object.fromEntries(
              Object.entries(row.room_requirements as Record<string, unknown>).filter(
                (entry): entry is [string, string] => typeof entry[1] === "string",
              ),
            )
          : {},
      image_urls: Array.isArray(row.image_urls)
        ? row.image_urls.filter((item): item is string => typeof item === "string")
        : [],
      brochure_url: row.brochure_url,
      preinstall_doc_url: row.preinstall_doc_url,
      list_price_usd: list,
      cost_price_usd: cost,
      commission_percent: commission,
      default_financing_notes: pricing?.default_financing_notes ?? null,
      margin_usd: estimateMarginUsd(list ?? 0, cost ?? 0),
      commission_usd: estimateCommissionUsd(list ?? 0, commission ?? 0),
    };
  });
}

export function extractEquipmentFromItems(items: unknown): Array<{
  id?: string;
  slug?: string;
  name?: string;
  brand?: string;
}> {
  if (!items || typeof items !== "object") return [];
  if (Array.isArray(items)) {
    return items.filter((item) => item && typeof item === "object") as Array<{
      id?: string;
      slug?: string;
      name?: string;
      brand?: string;
    }>;
  }
  const record = items as { equipment?: unknown };
  if (Array.isArray(record.equipment)) {
    return record.equipment.filter(
      (item) => item && typeof item === "object",
    ) as Array<{ id?: string; slug?: string; name?: string; brand?: string }>;
  }
  return [];
}

export function formatUsd(value: number | null | undefined): string {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
