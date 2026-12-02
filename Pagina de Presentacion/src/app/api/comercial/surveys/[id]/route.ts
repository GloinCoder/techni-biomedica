import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, context: Ctx) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-surveys-del:${auth.profile.id}:${ip}`,
    30,
    5 * 60,
  );
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const { data: existing } = await auth.supabase
    .from("site_surveys")
    .select("id, survey_data")
    .eq("id", id)
    .maybeSingle();

  if (existing?.survey_data && typeof existing.survey_data === "object") {
    const paths = Array.isArray(
      (existing.survey_data as { photo_paths?: string[] }).photo_paths,
    )
      ? ((existing.survey_data as { photo_paths: string[] }).photo_paths)
      : [];
    if (paths.length) {
      await auth.supabase.storage.from("site-surveys").remove(paths);
    }
  }

  const { error } = await auth.supabase
    .from("site_surveys")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("[comercial/surveys DELETE]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
