import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFImage,
  type PDFPage,
} from "pdf-lib";
import type { PublicEquipment } from "@/lib/equipment/types";
import { brandLabel, specialtyLabel } from "@/lib/equipment/labels";
import { CONTACT, SITE } from "@/lib/constants";

const NAVY = rgb(7 / 255, 21 / 255, 42 / 255);
const CYAN = rgb(84 / 255, 208 / 255, 206 / 255);
const RED = rgb(209 / 255, 30 / 255, 50 / 255);
const MUTED = rgb(82 / 255, 97 / 255, 121 / 255);
const LINE = rgb(226 / 255, 231 / 255, 238 / 255);
const WHITE = rgb(1, 1, 1);

/** StandardFonts (WinAnsi) no soportan varios glifos rioplatenses/técnicos. */
function pdfSafe(text: string): string {
  return text
    .replaceAll("≥", ">=")
    .replaceAll("≤", "<=")
    .replaceAll("×", "x")
    .replaceAll("·", "-")
    .replaceAll("–", "-")
    .replaceAll("—", "-")
    .replaceAll("“", '"')
    .replaceAll("”", '"')
    .replaceAll("‘", "'")
    .replaceAll("’", "'")
    .replaceAll("…", "...")
    .replaceAll("á", "a")
    .replaceAll("é", "e")
    .replaceAll("í", "i")
    .replaceAll("ó", "o")
    .replaceAll("ú", "u")
    .replaceAll("Á", "A")
    .replaceAll("É", "E")
    .replaceAll("Í", "I")
    .replaceAll("Ó", "O")
    .replaceAll("Ú", "U")
    .replaceAll("ñ", "n")
    .replaceAll("Ñ", "N")
    .replaceAll("ü", "u")
    .replaceAll("Ü", "U")
    .replaceAll(/[^\x20-\x7E]/g, "?");
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = pdfSafe(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }

  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

function drawSafeText(
  page: PDFPage,
  text: string,
  options: {
    x: number;
    y: number;
    size: number;
    font: PDFFont;
    color: ReturnType<typeof rgb>;
  },
) {
  page.drawText(pdfSafe(text), options);
}

async function loadLogo(pdf: PDFDocument): Promise<PDFImage | null> {
  try {
    const logoPath = path.join(
      process.cwd(),
      "public",
      "assets",
      "logo-techni-biomedica.png",
    );
    const bytes = await readFile(logoPath);
    return pdf.embedPng(bytes);
  } catch {
    return null;
  }
}

function drawFooter(page: PDFPage, font: PDFFont, pageWidth: number) {
  page.drawRectangle({
    x: 0,
    y: 0,
    width: pageWidth,
    height: 46,
    color: NAVY,
  });

  const contactLine = `${SITE.name} - technibiomedica.com.ar - ${CONTACT.email} - WhatsApp +54 9 261 707-4270`;
  drawSafeText(page, contactLine, {
    x: 40,
    y: 28,
    size: 7.5,
    font,
    color: WHITE,
  });
  drawSafeText(page, "Cobertura tecnica en Mendoza y en todo el pais.", {
    x: 40,
    y: 14,
    size: 7.5,
    font,
    color: CYAN,
  });
}

export async function buildDatasheetPdf(
  equipment: PublicEquipment,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const logo = await loadLogo(pdf);
  const { width, height } = page.getSize();

  page.drawRectangle({
    x: 0,
    y: height - 92,
    width,
    height: 92,
    color: NAVY,
  });

  if (logo) {
    const logoWidth = 118;
    const logoHeight = (logo.height / logo.width) * logoWidth;
    page.drawImage(logo, {
      x: 36,
      y: height - 28 - logoHeight,
      width: logoWidth,
      height: logoHeight,
    });
  } else {
    drawSafeText(page, SITE.name, {
      x: 40,
      y: height - 48,
      size: 14,
      font: fontBold,
      color: WHITE,
    });
  }

  drawSafeText(page, "FICHA TECNICA COMERCIAL", {
    x: 280,
    y: height - 42,
    size: 11,
    font: fontBold,
    color: WHITE,
  });

  page.drawRectangle({
    x: 280,
    y: height - 70,
    width: 110,
    height: 18,
    color: RED,
  });
  drawSafeText(page, brandLabel(equipment.brand).toUpperCase(), {
    x: 288,
    y: height - 64,
    size: 9,
    font: fontBold,
    color: WHITE,
  });

  let y = height - 120;
  const maxWidth = width - 80;

  for (const [index, line] of wrapText(equipment.name, fontBold, 16, maxWidth).entries()) {
    drawSafeText(page, line, {
      x: 40,
      y: y - index * 18,
      size: 16,
      font: fontBold,
      color: NAVY,
    });
  }
  y -= Math.max(18, wrapText(equipment.name, fontBold, 16, maxWidth).length * 18);

  drawSafeText(
    page,
    `${brandLabel(equipment.brand)} - ${specialtyLabel(equipment.specialty)}${
      equipment.modality ? ` - ${equipment.modality}` : ""
    }`,
    {
      x: 40,
      y,
      size: 9,
      font,
      color: MUTED,
    },
  );
  y -= 22;

  if (equipment.short_description) {
    for (const line of wrapText(equipment.short_description, font, 9.5, maxWidth)) {
      drawSafeText(page, line, { x: 40, y, size: 9.5, font, color: NAVY });
      y -= 13;
    }
    y -= 8;
  }

  drawSafeText(page, "Puntos clave", {
    x: 40,
    y,
    size: 11,
    font: fontBold,
    color: NAVY,
  });
  y -= 16;

  for (const highlight of equipment.highlights.slice(0, 5)) {
    page.drawCircle({ x: 46, y: y + 3, size: 2.2, color: CYAN });
    for (const [index, line] of wrapText(highlight, font, 9, maxWidth - 16).entries()) {
      drawSafeText(page, line, {
        x: 56,
        y: y - index * 12,
        size: 9,
        font,
        color: NAVY,
      });
    }
    y -= Math.max(14, wrapText(highlight, font, 9, maxWidth - 16).length * 12 + 4);
  }

  y -= 6;
  drawSafeText(page, "Especificaciones tecnicas", {
    x: 40,
    y,
    size: 11,
    font: fontBold,
    color: NAVY,
  });
  y -= 14;

  const specEntries = Object.entries(equipment.technical_specs).slice(0, 8);
  for (const [index, [label, value]] of specEntries.entries()) {
    if (index % 2 === 0) {
      page.drawRectangle({
        x: 40,
        y: y - 4,
        width: maxWidth,
        height: 16,
        color: rgb(0.96, 0.97, 0.98),
      });
    }
    drawSafeText(page, label, { x: 46, y, size: 8.5, font: fontBold, color: MUTED });
    const valueLines = wrapText(value, font, 8.5, maxWidth - 170);
    drawSafeText(page, valueLines[0] ?? "", {
      x: 210,
      y,
      size: 8.5,
      font,
      color: NAVY,
    });
    y -= 16;
  }

  y -= 8;
  drawSafeText(page, "Requisitos de pre-instalacion de sala", {
    x: 40,
    y,
    size: 11,
    font: fontBold,
    color: NAVY,
  });
  y -= 14;

  for (const [label, value] of Object.entries(equipment.room_requirements).slice(0, 5)) {
    drawSafeText(page, `${label}:`, {
      x: 46,
      y,
      size: 8.5,
      font: fontBold,
      color: RED,
    });
    y -= 12;
    for (const line of wrapText(value, font, 8.5, maxWidth - 12)) {
      drawSafeText(page, line, { x: 46, y, size: 8.5, font, color: NAVY });
      y -= 11;
    }
    y -= 4;
  }

  page.drawRectangle({
    x: 40,
    y: 58,
    width: maxWidth,
    height: 1,
    color: LINE,
  });

  drawFooter(page, font, width);
  return pdf.save();
}

export async function buildPreinstallChecklistPdf(
  equipment: PublicEquipment,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const { width, height } = page.getSize();

  page.drawRectangle({
    x: 0,
    y: height - 78,
    width,
    height: 78,
    color: NAVY,
  });

  drawSafeText(page, "CHECKLIST DE PRE-INSTALACION", {
    x: 40,
    y: height - 36,
    size: 14,
    font: fontBold,
    color: WHITE,
  });
  drawSafeText(page, equipment.name, {
    x: 40,
    y: height - 56,
    size: 10,
    font,
    color: CYAN,
  });

  let y = height - 110;
  drawSafeText(
    page,
    "Guia generada por Techni Biomedica para relevamiento de sala. Validar siempre con visita tecnica.",
    {
      x: 40,
      y,
      size: 9,
      font,
      color: MUTED,
    },
  );
  y -= 28;

  for (const [label, value] of Object.entries(equipment.room_requirements)) {
    page.drawRectangle({
      x: 40,
      y: y - 36,
      width: width - 80,
      height: 48,
      borderColor: LINE,
      borderWidth: 1,
    });
    drawSafeText(page, label, {
      x: 50,
      y: y - 6,
      size: 10,
      font: fontBold,
      color: NAVY,
    });
    for (const [index, line] of wrapText(value, font, 9, width - 110).entries()) {
      drawSafeText(page, line, {
        x: 50,
        y: y - 22 - index * 11,
        size: 9,
        font,
        color: MUTED,
      });
    }
    y -= 60;
  }

  y -= 8;
  drawSafeText(page, "Checklist operativo", {
    x: 40,
    y,
    size: 11,
    font: fontBold,
    color: NAVY,
  });
  y -= 18;

  const checks = [
    "Confirmar alimentacion electrica y protecciones segun ficha.",
    "Verificar blindaje radiologico con calculo provincial vigente.",
    "Reservar punto de red / VLAN clinica hacia PACS.",
    "Coordinar fecha de instalacion, puesta en marcha y capacitacion.",
    "Designar referente tecnico del centro para la recepcion del equipo.",
  ];

  for (const item of checks) {
    page.drawRectangle({
      x: 42,
      y: y - 1,
      width: 10,
      height: 10,
      borderColor: CYAN,
      borderWidth: 1.2,
    });
    drawSafeText(page, item, {
      x: 60,
      y,
      size: 9,
      font,
      color: NAVY,
    });
    y -= 18;
  }

  drawFooter(page, font, width);
  return pdf.save();
}
