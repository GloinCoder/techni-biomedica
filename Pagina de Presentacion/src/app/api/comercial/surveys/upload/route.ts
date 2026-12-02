import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import { extensionFromName } from "@/lib/commercial/upload";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const EXT = new Set(["jpg", "jpeg", "png", "webp"]);

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-survey-upload:${auth.profile.id}:${ip}`,
    40,
    5 * 60,
  );
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Formulario inválido." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Falta el archivo." }, { status: 400 });
  }

  const mime = file.type;
  const extRaw = extensionFromName(file.name).replace("jpeg", "jpg");
  if (!ALLOWED.has(mime) || !EXT.has(extRaw === "jpg" ? "jpg" : extRaw)) {
    return NextResponse.json(
      { error: "Solo se permiten JPG, PNG o WEBP." },
      { status: 400 },
    );
  }
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json(
      { error: "La imagen supera el máximo de 5 MB." },
      { status: 400 },
    );
  }

  const ext = extRaw === "jpeg" ? "jpg" : extRaw;
  const path = `${randomUUID()}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  const { error } = await auth.supabase.storage
    .from("site-surveys")
    .upload(path, bytes, {
      contentType: mime,
      upsert: false,
    });

  if (error) {
    console.error("[comercial/surveys/upload]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { data: signed } = await auth.supabase.storage
    .from("site-surveys")
    .createSignedUrl(path, 300);

  return NextResponse.json({
    ok: true,
    path,
    url: signed?.signedUrl ?? null,
  });
}
