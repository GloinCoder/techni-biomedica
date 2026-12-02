import { z } from "zod";

export const SEGMENTS = [
  "Clinica_Sanatorio",
  "Centro_Imagenes",
  "Odontologia",
  "Veterinaria",
  "Hospital_Publico",
  "Profesional_Independiente",
] as const;

export type Segment = (typeof SEGMENTS)[number];

export const SEGMENT_LABELS: Record<Segment, string> = {
  Clinica_Sanatorio: "Clínica / Sanatorio",
  Centro_Imagenes: "Centro de imágenes",
  Odontologia: "Odontología",
  Veterinaria: "Veterinaria",
  Hospital_Publico: "Hospital público",
  Profesional_Independiente: "Profesional independiente",
};

export const passwordSchema = z
  .string()
  .min(10, "La contraseña debe tener al menos 10 caracteres.")
  .regex(/[a-z]/, "Debe incluir al menos una minúscula.")
  .regex(/[A-Z]/, "Debe incluir al menos una mayúscula.")
  .regex(/[0-9]/, "Debe incluir al menos un número.")
  .regex(/[^A-Za-z0-9]/, "Debe incluir al menos un símbolo.");

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "Ingresá tu usuario o correo electrónico.")
    .max(254),
  password: z.string().min(1, "Ingresá tu contraseña.").max(128),
  next: z.string().optional(),
});

export const registerSchema = z.object({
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
  phone: z.string().trim().max(40).optional(),
  email: z
    .string()
    .trim()
    .email("Ingresá un correo electrónico válido.")
    .max(254),
  password: passwordSchema,
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Ingresá un correo electrónico válido.")
    .max(254),
});

export const updatePasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirmá tu contraseña."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
