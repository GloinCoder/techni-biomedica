import { z } from "zod";

export const QUOTE_REQUEST_STATUSES = [
  "pendiente",
  "en_revision",
  "cotizada",
  "archivada",
  "submitted",
] as const;

export const EQUIPMENT_BRANDS = ["GBA", "Tridiagnos", "Otro"] as const;

export const EQUIPMENT_SPECIALTIES = [
  "Radiologia",
  "Digitalizacion_DR",
  "Quirofano",
  "Mamografia",
  "Tomografia",
  "Resonancia",
  "Angiografia",
  "Ecografia",
  "Densimetria",
  "Odontologia",
  "Monitores",
  "Estetica",
  "Accesorios",
  "Veterinaria",
] as const;

const keyValueSchema = z.record(z.string(), z.string());

export const equipmentUpsertSchema = z.object({
  name: z.string().trim().min(3).max(180),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(180)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug inválido."),
  brand: z.enum(EQUIPMENT_BRANDS),
  specialty: z.enum(EQUIPMENT_SPECIALTIES).nullable().optional(),
  modality: z.string().trim().max(80).nullable().optional(),
  short_description: z.string().trim().max(600).nullable().optional(),
  highlights: z.array(z.string().trim().min(1).max(220)).max(8).default([]),
  technical_specs: keyValueSchema.default({}),
  room_requirements: keyValueSchema.default({}),
  image_urls: z.array(z.string().trim().min(1).max(700)).max(12).default([]),
  brochure_url: z.string().trim().max(700).nullable().optional(),
  preinstall_doc_url: z.string().trim().max(700).nullable().optional(),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(false),
  pricing: z.object({
    list_price_usd: z.number().nonnegative().nullable().optional(),
    cost_price_usd: z.number().nonnegative().nullable().optional(),
    commission_percent: z.number().min(0).max(100).nullable().optional(),
    default_financing_notes: z.string().trim().max(1000).nullable().optional(),
  }),
});

export const quoteRequestStatusSchema = z.object({
  status: z.enum(["pendiente", "en_revision", "cotizada", "archivada"]),
});

export const uploadKindSchema = z.enum([
  "equipment-image",
  "brochure",
  "preinstall-doc",
]);

export type EquipmentUpsertInput = z.infer<typeof equipmentUpsertSchema>;
