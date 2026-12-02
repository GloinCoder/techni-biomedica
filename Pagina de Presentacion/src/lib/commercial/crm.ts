export const OPPORTUNITY_STAGES = [
  "prospecto",
  "contactado",
  "relevamiento",
  "cotizado",
  "financiacion",
  "ganado",
  "perdido",
] as const;

export type OpportunityStage = (typeof OPPORTUNITY_STAGES)[number];

export const OPPORTUNITY_STAGE_LABELS: Record<OpportunityStage, string> = {
  prospecto: "Prospecto",
  contactado: "Contactado",
  relevamiento: "Relevamiento",
  cotizado: "Cotizado",
  financiacion: "Financiación",
  ganado: "Ganado",
  perdido: "Perdido",
};

export const OPEN_OPPORTUNITY_STAGES = OPPORTUNITY_STAGES.filter(
  (stage) => stage !== "ganado" && stage !== "perdido",
);

export const ACCOUNT_SEGMENTS = [
  "Clinica_Sanatorio",
  "Centro_Imagenes",
  "Odontologia",
  "Veterinaria",
  "Hospital_Publico",
  "Profesional_Independiente",
] as const;

export const QUOTE_STATUSES = [
  "borrador",
  "enviado",
  "visto",
  "aceptado",
  "vencido",
] as const;

export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  borrador: "Borrador",
  enviado: "Enviado",
  visto: "Visto",
  aceptado: "Aceptado",
  vencido: "Vencido",
};

export type QuoteItem = {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  unit_price_usd: number;
  is_optional: boolean;
  equipment_id?: string | null;
  equipment_slug?: string | null;
};

export type QuoteRoiSnapshot = {
  equipmentPriceUsd: number;
  downPaymentPercent: number;
  termMonths: number;
  annualRatePercent: number;
  studyValueUsd: number;
  studiesPerDay: number;
  workingDaysPerMonth: number;
  operatingCostPercent: number;
};

export function isShareToken(value: string): boolean {
  // Accept 32 (new) through 64 hex to cover legacy gen_random_bytes(24)=48.
  return /^[a-f0-9]{32,64}$/i.test(value.trim());
}

export function createShareToken(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function sumQuoteItems(items: QuoteItem[], optional = false): number {
  return items
    .filter((item) => Boolean(item.is_optional) === optional)
    .reduce(
      (sum, item) => sum + Number(item.quantity || 0) * Number(item.unit_price_usd || 0),
      0,
    );
}

export function followupTone(
  dateValue: string | null | undefined,
  stage: string,
): "overdue" | "today" | "none" {
  if (!dateValue) return "none";
  if (stage === "ganado" || stage === "perdido") return "none";
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");
  const todayIso = `${y}-${m}-${d}`;
  if (dateValue < todayIso) return "overdue";
  if (dateValue === todayIso) return "today";
  return "none";
}
