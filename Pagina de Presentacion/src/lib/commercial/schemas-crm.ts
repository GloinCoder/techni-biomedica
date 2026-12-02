import { z } from "zod";
import {
  ACCOUNT_SEGMENTS,
  OPPORTUNITY_STAGES,
  QUOTE_STATUSES,
} from "@/lib/commercial/crm";

export const accountSchema = z.object({
  name: z.string().trim().min(2).max(180),
  segment: z.enum(ACCOUNT_SEGMENTS).nullable().optional(),
  organization: z.string().trim().max(180).nullable().optional(),
  city: z.string().trim().max(120).nullable().optional(),
  contact_name: z.string().trim().max(160).nullable().optional(),
  contact_email: z
    .string()
    .trim()
    .email()
    .max(254)
    .nullable()
    .optional()
    .or(z.literal("").transform(() => null)),
  contact_phone: z.string().trim().max(40).nullable().optional(),
  notes: z.string().trim().max(4000).nullable().optional(),
});

export const opportunitySchema = z.object({
  account_id: z.string().uuid(),
  title: z.string().trim().min(2).max(200),
  stage: z.enum(OPPORTUNITY_STAGES).default("prospecto"),
  estimated_value_usd: z.number().nonnegative().nullable().optional(),
  notes: z.string().trim().max(4000).nullable().optional(),
  next_followup_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
});

export const quoteItemSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().max(500).optional(),
  quantity: z.number().positive().max(9999),
  unit_price_usd: z.number().nonnegative(),
  is_optional: z.boolean().default(false),
  equipment_id: z.string().uuid().nullable().optional(),
  equipment_slug: z.string().trim().max(180).nullable().optional(),
});

export const roiSnapshotSchema = z.object({
  equipmentPriceUsd: z.number().nonnegative(),
  downPaymentPercent: z.number().min(0).max(100),
  termMonths: z.number().int().min(0).max(120),
  annualRatePercent: z.number().min(0).max(100),
  studyValueUsd: z.number().nonnegative(),
  studiesPerDay: z.number().nonnegative(),
  workingDaysPerMonth: z.number().positive().max(31),
  operatingCostPercent: z.number().min(0).max(95),
});

export const quoteUpsertSchema = z.object({
  account_id: z.string().uuid(),
  opportunity_id: z.string().uuid().nullable().optional(),
  client_user_id: z.string().uuid().nullable().optional(),
  items: z.array(quoteItemSchema).min(1).max(80),
  financing_terms: z.string().trim().max(4000).nullable().optional(),
  warranty_terms: z.string().trim().max(4000).nullable().optional(),
  valid_until: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
  status: z.enum(QUOTE_STATUSES).default("borrador"),
  roi_snapshot: roiSnapshotSchema.nullable().optional(),
  attach_roi: z.boolean().optional(),
});

export const quoteStatusSchema = z.object({
  status: z.enum(QUOTE_STATUSES),
});

export const surveyUpsertSchema = z.object({
  account_id: z.string().uuid(),
  opportunity_id: z.string().uuid().nullable().optional(),
  status: z.enum(["draft", "completed", "scheduled"]).default("draft"),
  scheduled_at: z.string().datetime().nullable().optional(),
  survey_data: z
    .object({
      current_equipment: z.string().trim().max(2000).optional(),
      pain_points: z.string().trim().max(2000).optional(),
      room_dimensions: z.string().trim().max(500).optional(),
      power_supply: z.string().trim().max(500).optional(),
      lead_shielding_status: z.string().trim().max(500).optional(),
      has_pacs_dicom: z.boolean().optional(),
      photo_paths: z.array(z.string().min(1).max(400)).max(20).optional(),
      recommendations: z.string().trim().max(2000).optional(),
      city: z.string().trim().max(120).optional(),
    })
    .default({}),
});
