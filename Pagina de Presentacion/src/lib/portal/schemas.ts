import { z } from "zod";
import { SEGMENTS } from "@/lib/auth/schemas";

export const quoteRequestSchema = z.object({
  projectName: z
    .string()
    .trim()
    .min(2, "Ingresá un nombre de proyecto.")
    .max(120),
  equipmentSlugs: z
    .array(z.string().trim().min(1).max(160))
    .min(1, "Seleccioná al menos un equipo.")
    .max(20),
  needsFinancing: z.boolean().default(false),
  needsSiteSurvey: z.boolean().default(false),
  notes: z.string().trim().max(2000).optional().default(""),
});

export const profileUpdateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Ingresá tu nombre completo.")
    .max(120),
  organization: z
    .string()
    .trim()
    .min(2, "Ingresá la institución u organización.")
    .max(160),
  segment: z.enum(SEGMENTS),
  phone: z.string().trim().max(40).optional().default(""),
});

export type QuoteRequestInput = z.infer<typeof quoteRequestSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
