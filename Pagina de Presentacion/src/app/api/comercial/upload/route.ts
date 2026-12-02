import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import { uploadKindSchema } from "@/lib/commercial/schemas";
import {
  buildStorageObjectPath,
  validateUploadFile,
} from "@/lib/commercial/upload";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-upload:${auth.profile.id}:${ip}`,
    60,
    5 * 60,
  );
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Formulario inválido." }, { status: 400 });
  }

  const kindParsed = uploadKindSchema.safeParse(form.get("kind"));
  if (!kindParsed.success) {
    return NextResponse.json({ error: "Tipo de archivo inválido." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Falta el archivo." }, { status: 400 });
  }

  const equipmentIdRaw = form.get("equipmentId");
  const equipmentId =
    typeof equipmentIdRaw === "string" && equipmentIdRaw.trim()
      ? equipmentIdRaw.trim()
      : null;

  const validated = validateUploadFile(kindParsed.data, file);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const path = buildStorageObjectPath(
    kindParsed.data,
    equipmentId,
    validated.ext,
  );

  const bytes = Buffer.from(await file.arrayBuffer());
  const { error } = await auth.supabase.storage
    .from(validated.bucket)
    .upload(path, bytes, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    console.error("[comercial/upload]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (validated.bucket === "equipment-media") {
    const { data } = auth.supabase.storage
      .from(validated.bucket)
      .getPublicUrl(path);
    return NextResponse.json({
      ok: true,
      bucket: validated.bucket,
      path,
      url: data.publicUrl,
    });
  }

  return NextResponse.json({
    ok: true,
    bucket: validated.bucket,
    path,
    url: path,
  });
}
