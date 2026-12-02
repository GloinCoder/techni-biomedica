import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import type { QuoteItem, QuoteRoiSnapshot } from "@/lib/commercial/crm";
import { sumQuoteItems } from "@/lib/commercial/crm";
import { CONTACT, SITE } from "@/lib/constants";

const NAVY = rgb(7 / 255, 21 / 255, 42 / 255);
const CYAN = rgb(84 / 255, 208 / 255, 206 / 255);
const RED = rgb(209 / 255, 30 / 255, 50 / 255);
const MUTED = rgb(82 / 255, 97 / 255, 121 / 255);
const WHITE = rgb(1, 1, 1);

function pdfSafe(text: string): string {
  return text
    .replaceAll("≥", ">=")
    .replaceAll("≤", "<=")
    .replaceAll("×", "x")
    .replaceAll("·", "-")
    .replaceAll("–", "-")
    .replaceAll("—", "-")
    .replaceAll(/[áàä]/gi, (m) => (m === m.toUpperCase() ? "A" : "a"))
    .replaceAll(/[éèë]/gi, (m) => (m === m.toUpperCase() ? "E" : "e"))
    .replaceAll(/[íìï]/gi, (m) => (m === m.toUpperCase() ? "I" : "i"))
    .replaceAll(/[óòö]/gi, (m) => (m === m.toUpperCase() ? "O" : "o"))
    .replaceAll(/[úùü]/gi, (m) => (m === m.toUpperCase() ? "U" : "u"))
    .replaceAll(/ñ/gi, (m) => (m === "Ñ" ? "N" : "n"))
    .replaceAll(/[^\x20-\x7E]/g, "?");
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = pdfSafe(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= maxWidth) current = next;
    else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

function drawText(
  page: PDFPage,
  text: string,
  opts: { x: number; y: number; size: number; font: PDFFont; color: ReturnType<typeof rgb> },
) {
  page.drawText(pdfSafe(text), opts);
}

function money(value: number): string {
  return `USD ${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export type QuotePdfInput = {
  quoteNumber: string;
  accountName: string;
  accountOrg?: string | null;
  createdAt: string;
  validUntil?: string | null;
  items: QuoteItem[];
  financingTerms?: string | null;
  warrantyTerms?: string | null;
  roiSnapshot?: QuoteRoiSnapshot | null;
  title?: string;
};

async function loadLogo(pdf: PDFDocument) {
  try {
    const bytes = await readFile(
      path.join(process.cwd(), "public", "assets", "logo-techni-biomedica.png"),
    );
    return pdf.embedPng(bytes);
  } catch {
    return null;
  }
}

export async function buildQuotePdf(input: QuotePdfInput): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const logo = await loadLogo(pdf);
  const { width, height } = page.getSize();

  page.drawRectangle({ x: 0, y: height - 88, width, height: 88, color: NAVY });
  if (logo) {
    const w = 120;
    const h = (logo.height / logo.width) * w;
    page.drawImage(logo, { x: 36, y: height - 24 - h, width: w, height: h });
  } else {
    drawText(page, SITE.name, {
      x: 40,
      y: height - 48,
      size: 14,
      font: bold,
      color: WHITE,
    });
  }

  drawText(page, input.title || "PROPUESTA COMERCIAL", {
    x: 280,
    y: height - 40,
    size: 12,
    font: bold,
    color: WHITE,
  });
  drawText(page, input.quoteNumber, {
    x: 280,
    y: height - 58,
    size: 10,
    font,
    color: CYAN,
  });

  let y = height - 115;
  drawText(page, `Destinatario: ${input.accountName}`, {
    x: 40,
    y,
    size: 10,
    font: bold,
    color: NAVY,
  });
  y -= 14;
  if (input.accountOrg) {
    drawText(page, input.accountOrg, { x: 40, y, size: 9, font, color: MUTED });
    y -= 14;
  }
  drawText(
    page,
    `Emision: ${input.createdAt}${input.validUntil ? `  |  Validez: ${input.validUntil}` : ""}`,
    { x: 40, y, size: 9, font, color: MUTED },
  );
  y -= 22;

  const base = input.items.filter((i) => !i.is_optional);
  const optional = input.items.filter((i) => i.is_optional);

  drawText(page, "Items incluidos", {
    x: 40,
    y,
    size: 11,
    font: bold,
    color: NAVY,
  });
  y -= 16;

  for (const item of base) {
    const line = `${item.quantity} x ${item.name}`;
    drawText(page, line, { x: 46, y, size: 9, font: bold, color: NAVY });
    const total = item.quantity * item.unit_price_usd;
    drawText(page, money(total), {
      x: 420,
      y,
      size: 9,
      font,
      color: NAVY,
    });
    y -= 12;
    if (item.description) {
      for (const w of wrapText(item.description, font, 8, 360)) {
        drawText(page, w, { x: 54, y, size: 8, font, color: MUTED });
        y -= 10;
      }
    }
    y -= 4;
  }

  y -= 6;
  drawText(page, `Total base: ${money(sumQuoteItems(input.items, false))}`, {
    x: 40,
    y,
    size: 11,
    font: bold,
    color: RED,
  });
  y -= 20;

  if (optional.length) {
    drawText(page, "Opcionales sugeridos", {
      x: 40,
      y,
      size: 11,
      font: bold,
      color: NAVY,
    });
    y -= 14;
    for (const item of optional) {
      drawText(
        page,
        `${item.quantity} x ${item.name}  (${money(item.quantity * item.unit_price_usd)})`,
        { x: 46, y, size: 9, font, color: MUTED },
      );
      y -= 12;
    }
    y -= 8;
  }

  if (input.financingTerms) {
    drawText(page, "Condiciones de financiacion", {
      x: 40,
      y,
      size: 11,
      font: bold,
      color: NAVY,
    });
    y -= 14;
    for (const line of wrapText(input.financingTerms, font, 9, 500)) {
      drawText(page, line, { x: 46, y, size: 9, font, color: NAVY });
      y -= 11;
    }
    y -= 8;
  }

  if (input.warrantyTerms) {
    drawText(page, "Garantia y respaldo tecnico", {
      x: 40,
      y,
      size: 11,
      font: bold,
      color: NAVY,
    });
    y -= 14;
    for (const line of wrapText(input.warrantyTerms, font, 9, 500)) {
      drawText(page, line, { x: 46, y, size: 9, font, color: NAVY });
      y -= 11;
    }
    y -= 8;
  }

  if (input.roiSnapshot) {
    const r = input.roiSnapshot;
    drawText(page, "Escenario de repago de referencia", {
      x: 40,
      y,
      size: 11,
      font: bold,
      color: NAVY,
    });
    y -= 14;
    drawText(
      page,
      `Precio ${money(r.equipmentPriceUsd)} | Anticipo ${r.downPaymentPercent}% | Plazo ${r.termMonths} meses | Tasa ${r.annualRatePercent}%`,
      { x: 46, y, size: 8.5, font, color: MUTED },
    );
    y -= 12;
    drawText(
      page,
      `Estudio ${money(r.studyValueUsd)} | ${r.studiesPerDay} estudios/dia | ${r.workingDaysPerMonth} dias/mes | Costo op. ${r.operatingCostPercent}%`,
      { x: 46, y, size: 8.5, font, color: MUTED },
    );
  }

  page.drawRectangle({ x: 0, y: 0, width, height: 42, color: NAVY });
  drawText(
    page,
    `${SITE.name} | technibiomedica.com.ar | ${CONTACT.email} | WhatsApp +54 9 261 707-4270`,
    { x: 36, y: 18, size: 7.5, font, color: WHITE },
  );

  return pdf.save();
}

export type SurveyPdfInput = {
  accountName: string;
  city?: string | null;
  contactName?: string | null;
  createdAt: string;
  currentEquipment?: string;
  painPoints?: string;
  roomDimensions?: string;
  powerSupply?: string;
  leadShieldingStatus?: string;
  hasPacsDicom?: boolean;
  recommendations?: string;
};

export async function buildSurveyPdf(input: SurveyPdfInput): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const logo = await loadLogo(pdf);
  const { width, height } = page.getSize();

  page.drawRectangle({ x: 0, y: height - 80, width, height: 80, color: NAVY });
  if (logo) {
    const w = 110;
    const h = (logo.height / logo.width) * w;
    page.drawImage(logo, { x: 36, y: height - 22 - h, width: w, height: h });
  }
  drawText(page, "INFORME TECNICO DE RELEVAMIENTO DE SALA", {
    x: 170,
    y: height - 42,
    size: 11,
    font: bold,
    color: WHITE,
  });

  let y = height - 110;
  const rows: Array<[string, string]> = [
    ["Institucion", input.accountName],
    ["Ciudad", input.city || "-"],
    ["Contacto", input.contactName || "-"],
    ["Fecha de visita", input.createdAt],
    ["Equipos actuales", input.currentEquipment || "-"],
    ["Dolores / fallas", input.painPoints || "-"],
    ["Dimensiones de sala", input.roomDimensions || "-"],
    ["Alimentacion electrica", input.powerSupply || "-"],
    ["Blindaje plomado", input.leadShieldingStatus || "-"],
    ["PACS / DICOM", input.hasPacsDicom ? "Si" : "No / A verificar"],
  ];

  for (const [label, value] of rows) {
    drawText(page, `${label}:`, { x: 40, y, size: 9, font: bold, color: RED });
    y -= 12;
    for (const line of wrapText(value, font, 9, 500)) {
      drawText(page, line, { x: 48, y, size: 9, font, color: NAVY });
      y -= 11;
    }
    y -= 6;
  }

  drawText(page, "Recomendaciones de pre-instalacion", {
    x: 40,
    y,
    size: 11,
    font: bold,
    color: NAVY,
  });
  y -= 14;
  const rec =
    input.recommendations ||
    "Validar alimentacion, blindaje y punto de red PACS antes de la instalacion. Coordinar visita tecnica de puesta en marcha con Techni Biomedica.";
  for (const line of wrapText(rec, font, 9, 500)) {
    drawText(page, line, { x: 48, y, size: 9, font, color: MUTED });
    y -= 11;
  }

  page.drawRectangle({ x: 0, y: 0, width, height: 42, color: NAVY });
  drawText(
    page,
    `${SITE.name} | Documento tecnico sin datos comerciales | ${CONTACT.email}`,
    { x: 36, y: 18, size: 7.5, font, color: WHITE },
  );

  return pdf.save();
}
