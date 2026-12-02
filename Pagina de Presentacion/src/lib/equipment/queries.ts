import "server-only";

import {
  isKnownBrand,
  isKnownSpecialty,
} from "@/lib/equipment/labels";
import type {
  EquipmentFilters,
  PublicEquipment,
  PublicEquipmentListItem,
} from "@/lib/equipment/types";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

/** Columnas públicas explícitas: nunca equipment_pricing ni costos. */
export const PUBLIC_EQUIPMENT_COLUMNS =
  "id, slug, name, brand, specialty, modality, short_description, highlights, technical_specs, room_requirements, preinstall_doc_url, brochure_url, image_urls, is_featured" as const;

export const PUBLIC_EQUIPMENT_LIST_COLUMNS =
  "id, slug, name, brand, specialty, modality, short_description, highlights, technical_specs, image_urls, is_featured" as const;

function asStringRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  const result: Record<string, string> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === "string" && entry.trim()) {
      result[key] = entry;
    } else if (typeof entry === "number" || typeof entry === "boolean") {
      result[key] = String(entry);
    }
  }
  return result;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

function mapListItem(row: Record<string, unknown>): PublicEquipmentListItem {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    brand: row.brand as PublicEquipmentListItem["brand"],
    specialty: (row.specialty as string | null) ?? null,
    modality: (row.modality as string | null) ?? null,
    short_description: (row.short_description as string | null) ?? null,
    highlights: asStringArray(row.highlights),
    technical_specs: asStringRecord(row.technical_specs),
    image_urls: asStringArray(row.image_urls),
    is_featured: Boolean(row.is_featured),
  };
}

function mapEquipment(row: Record<string, unknown>): PublicEquipment {
  return {
    ...mapListItem(row),
    room_requirements: asStringRecord(row.room_requirements),
    preinstall_doc_url: (row.preinstall_doc_url as string | null) ?? null,
    brochure_url: (row.brochure_url as string | null) ?? null,
  };
}

export async function listPublicEquipment(
  filters: EquipmentFilters = {},
): Promise<PublicEquipmentListItem[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = await createClient();
  let query = supabase
    .from("equipment")
    .select(PUBLIC_EQUIPMENT_LIST_COLUMNS)
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("name", { ascending: true });

  if (filters.brand && isKnownBrand(filters.brand)) {
    query = query.eq("brand", filters.brand);
  }

  if (filters.specialty && isKnownSpecialty(filters.specialty)) {
    query = query.eq("specialty", filters.specialty);
  }

  if (filters.q?.trim()) {
    const term = filters.q
      .trim()
      .replaceAll(/[%_,()]/g, " ")
      .replaceAll(/\s+/g, " ")
      .slice(0, 80);
    if (term) {
      query = query.or(
        `name.ilike.%${term}%,short_description.ilike.%${term}%,modality.ilike.%${term}%,brand.ilike.%${term}%`,
      );
    }
  }

  const { data, error } = await query;
  if (error) {
    console.error("[equipment] listPublicEquipment:", error.message);
    return [];
  }

  return (data ?? []).map((row) => mapListItem(row as Record<string, unknown>));
}

export async function getPublicEquipmentBySlug(
  slug: string,
): Promise<PublicEquipment | null> {
  if (!isSupabaseConfigured() || !slug.trim()) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("equipment")
    .select(PUBLIC_EQUIPMENT_COLUMNS)
    .eq("slug", slug.trim())
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    console.error("[equipment] getPublicEquipmentBySlug:", error.message);
    return null;
  }

  if (!data) {
    return null;
  }

  return mapEquipment(data as Record<string, unknown>);
}

