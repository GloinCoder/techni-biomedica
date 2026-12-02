import type { EquipmentBrand, EquipmentSpecialty } from "@/lib/equipment/types";

export const BRAND_OPTIONS = [
  { value: "", label: "Todas" },
  { value: "GBA", label: "GBA" },
  { value: "Tridiagnos", label: "Tridiagnos" },
  { value: "Otro", label: "Odontología / Otro" },
] as const;

export const SPECIALTY_OPTIONS = [
  { value: "", label: "Todas" },
  { value: "Radiologia", label: "Radiología" },
  { value: "Digitalizacion_DR", label: "Digitalización DR" },
  { value: "Quirofano", label: "Quirófano" },
  { value: "Mamografia", label: "Mamografía" },
  { value: "Tomografia", label: "Tomografía" },
  { value: "Resonancia", label: "Resonancia" },
  { value: "Angiografia", label: "Angiografía" },
  { value: "Ecografia", label: "Ecografía" },
  { value: "Densimetria", label: "Densitometría" },
  { value: "Odontologia", label: "Odontología" },
  { value: "Monitores", label: "Monitores" },
  { value: "Estetica", label: "Estética / Láser" },
  { value: "Accesorios", label: "Accesorios" },
  { value: "Veterinaria", label: "Veterinaria" },
] as const;

const SPECIALTY_LABELS: Record<string, string> = Object.fromEntries(
  SPECIALTY_OPTIONS.filter((option) => option.value).map((option) => [
    option.value,
    option.label,
  ]),
);

export function specialtyLabel(value: string | null | undefined): string {
  if (!value) return "Equipamiento";
  return SPECIALTY_LABELS[value] ?? value.replaceAll("_", " ");
}

export function brandLabel(value: EquipmentBrand | string | null | undefined): string {
  if (!value) return "Marca";
  if (value === "Otro") return "Odontología";
  return value;
}

export function isKnownSpecialty(value: string): value is EquipmentSpecialty {
  return SPECIALTY_OPTIONS.some((option) => option.value === value);
}

export function isKnownBrand(value: string): value is EquipmentBrand {
  return value === "GBA" || value === "Tridiagnos" || value === "Otro";
}
