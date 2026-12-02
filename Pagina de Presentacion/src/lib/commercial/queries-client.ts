/** Helpers seguros para componentes cliente (sin server-only). */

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

export function formatUsd(value: number | null | undefined): string {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value));
}
