import "server-only";

import { PUBLIC_EQUIPMENT_LIST_COLUMNS } from "@/lib/equipment/queries";
import type { PublicEquipmentListItem } from "@/lib/equipment/types";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type QuoteRequestRow = {
  id: string;
  project_name: string | null;
  notes: string | null;
  status: string;
  items: unknown;
  created_at: string;
};

export type QuoteRow = {
  id: string;
  quote_number: string;
  items: unknown;
  total_usd: number | null;
  valid_until: string | null;
  status: string;
  financing_terms: string | null;
  created_at: string;
};

export type BiomedicalAssetRow = {
  id: string;
  name: string;
  brand: string | null;
  model: string | null;
  serial_number: string | null;
  location: string | null;
  notes: string | null;
  installed_at: string | null;
  service_records: ServiceRecordRow[] | null;
};

export type ServiceRecordRow = {
  id: string;
  service_type: string;
  summary: string | null;
  performed_at: string | null;
  technician_notes: string | null;
};

function asListItem(row: Record<string, unknown>): PublicEquipmentListItem {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    brand: row.brand as PublicEquipmentListItem["brand"],
    specialty: (row.specialty as string | null) ?? null,
    modality: (row.modality as string | null) ?? null,
    short_description: (row.short_description as string | null) ?? null,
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
    image_urls: Array.isArray(row.image_urls)
      ? row.image_urls.filter((item): item is string => typeof item === "string")
      : [],
    is_featured: Boolean(row.is_featured),
  };
}

export async function getPortalSummary(userId: string) {
  if (!isSupabaseConfigured()) {
    return { quoteRequests: 0, activeQuotes: 0, assets: 0 };
  }

  const supabase = await createClient();

  const [requests, quotes, assets] = await Promise.all([
    supabase
      .from("client_quote_requests")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("quotes")
      .select("id", { count: "exact", head: true })
      .eq("client_user_id", userId)
      .neq("status", "draft"),
    supabase
      .from("biomedical_assets")
      .select("id", { count: "exact", head: true })
      .eq("owner_user_id", userId),
  ]);

  return {
    quoteRequests: requests.count ?? 0,
    activeQuotes: quotes.count ?? 0,
    assets: assets.count ?? 0,
  };
}

export async function listCatalogForPortal(): Promise<PublicEquipmentListItem[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("equipment")
    .select(PUBLIC_EQUIPMENT_LIST_COLUMNS)
    .eq("is_published", true)
    .order("name", { ascending: true });

  if (error) {
    console.error("[portal] listCatalogForPortal:", error.message);
    return [];
  }

  return (data ?? []).map((row) => asListItem(row as Record<string, unknown>));
}

export async function listQuoteRequests(userId: string): Promise<QuoteRequestRow[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("client_quote_requests")
    .select("id, project_name, notes, status, items, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[portal] listQuoteRequests:", error.message);
    return [];
  }

  return (data ?? []) as QuoteRequestRow[];
}

export async function listClientQuotes(userId: string): Promise<QuoteRow[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quotes")
    .select(
      "id, quote_number, items, total_usd, valid_until, status, financing_terms, created_at",
    )
    .eq("client_user_id", userId)
    .neq("status", "borrador")
    .neq("status", "draft")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[portal] listClientQuotes:", error.message);
    return [];
  }

  return (data ?? []) as QuoteRow[];
}

export async function listBiomedicalAssets(
  userId: string,
): Promise<BiomedicalAssetRow[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("biomedical_assets")
    .select(
      "id, name, brand, model, serial_number, location, notes, installed_at, service_records(id, service_type, summary, performed_at, technician_notes)",
    )
    .eq("owner_user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[portal] listBiomedicalAssets:", error.message);
    return [];
  }

  return (data ?? []) as BiomedicalAssetRow[];
}

export function formatUsd(value: number | null | undefined): string {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function quoteStatusLabel(status: string): string {
  const map: Record<string, string> = {
    submitted: "Enviada",
    pendiente: "Pendiente",
    en_revision: "En revisión",
    cotizada: "Cotizada",
    draft: "Borrador",
    sent: "Enviada",
    accepted: "Aceptada",
    expired: "Vencida",
    rejected: "Rechazada",
  };
  return map[status] ?? status.replaceAll("_", " ");
}
