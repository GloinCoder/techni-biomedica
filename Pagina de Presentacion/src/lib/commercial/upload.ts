import "server-only";

import { randomUUID } from "node:crypto";

export type UploadKind = "equipment-image" | "brochure" | "preinstall-doc";

const IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const PDF_MIME = new Set(["application/pdf"]);

const IMAGE_EXT = new Set(["jpg", "jpeg", "png", "webp"]);
const PDF_EXT = new Set(["pdf"]);

export function extensionFromName(filename: string): string {
  const parts = filename.toLowerCase().split(".");
  return parts.length > 1 ? (parts.at(-1) ?? "") : "";
}

export function validateUploadFile(
  kind: UploadKind,
  file: File,
): { ok: true; ext: string; bucket: string } | { ok: false; error: string } {
  const ext = extensionFromName(file.name).replace("jpeg", "jpg");
  const mime = file.type;

  if (kind === "equipment-image") {
    const normalizedExt = ext === "jpeg" ? "jpg" : ext;
    const mimeOk = !mime || IMAGE_MIME.has(mime);
    if (!mimeOk || !IMAGE_EXT.has(normalizedExt)) {
      return { ok: false, error: "Solo se permiten JPG, PNG o WEBP." };
    }
    if (file.size > 5 * 1024 * 1024) {
      return { ok: false, error: "La imagen supera el máximo de 5 MB." };
    }
    return { ok: true, ext: normalizedExt, bucket: "equipment-media" };
  }

  const pdfMimeOk = !mime || PDF_MIME.has(mime);
  if (!pdfMimeOk || !PDF_EXT.has(ext)) {
    return { ok: false, error: "Solo se permiten PDF." };
  }
  if (file.size > 15 * 1024 * 1024) {
    return { ok: false, error: "El PDF supera el máximo de 15 MB." };
  }

  return {
    ok: true,
    ext: "pdf",
    bucket: kind === "preinstall-doc" ? "technical-docs" : "equipment-media",
  };
}

export function buildStorageObjectPath(
  kind: UploadKind,
  equipmentId: string | null,
  ext: string,
): string {
  const id = randomUUID();
  const safeExt = ext.replace(/[^a-z0-9]/g, "") || "bin";
  const prefix = equipmentId ? `equipment/${equipmentId}` : "equipment/tmp";

  if (kind === "equipment-image") return `${prefix}/images/${id}.${safeExt}`;
  if (kind === "brochure") return `${prefix}/brochures/${id}.${safeExt}`;
  return `${prefix}/preinstall/${id}.${safeExt}`;
}
