import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import { surveyUpsertSchema } from "@/lib/commercial/schemas-crm";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

async function signedPhotoUrls(
  supabase: SupabaseClient,
  paths: string[],
): Promise<string[]> {
  if (!paths.length) return [];
  const urls: string[] = [];
  for (const path of paths) {
    const { data } = await supabase.storage
      .from("site-surveys")
      .createSignedUrl(path, 300);
    if (data?.signedUrl) urls.push(data.signedUrl);
  }
  return urls;
}

export async function GET() {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const { data, error } = await auth.supabase
    .from("site_surveys")
    .select(
      `
      id,
      account_id,
      opportunity_id,
      survey_data,
      status,
      scheduled_at,
      completed_at,
      created_at,
      updated_at,
      account:accounts (
        id,
        name,
        segment,
        city,
        contact_name,
        contact_phone
      )
    `,
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[comercial/surveys GET]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const surveys = [];
  for (const row of data ?? []) {
    const accountRaw = row.account as
      | Record<string, unknown>
      | Record<string, unknown>[]
      | null;
    const account = Array.isArray(accountRaw)
      ? accountRaw[0] ?? null
      : accountRaw;
    const surveyData =
      row.survey_data && typeof row.survey_data === "object"
        ? (row.survey_data as Record<string, unknown>)
        : {};
    const photoPaths = Array.isArray(surveyData.photo_paths)
      ? (surveyData.photo_paths as string[])
      : [];
    const photo_urls = await signedPhotoUrls(auth.supabase, photoPaths);
    surveys.push({
      ...row,
      account,
      survey_data: surveyData,
      photo_urls,
    });
  }

  return NextResponse.json({ surveys });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-surveys:${auth.profile.id}:${ip}`,
    40,
    5 * 60,
  );
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = surveyUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 },
    );
  }

  const status = parsed.data.status;
  const { data, error } = await auth.supabase
    .from("site_surveys")
    .insert({
      account_id: parsed.data.account_id,
      opportunity_id: parsed.data.opportunity_id ?? null,
      survey_data: parsed.data.survey_data ?? {},
      status,
      scheduled_at: parsed.data.scheduled_at ?? null,
      completed_at: status === "completed" ? new Date().toISOString() : null,
    })
    .select(
      `
      id,
      account_id,
      opportunity_id,
      survey_data,
      status,
      scheduled_at,
      completed_at,
      created_at,
      updated_at
    `,
    )
    .single();

  if (error || !data) {
    console.error("[comercial/surveys POST]", error?.message);
    return NextResponse.json(
      { error: error?.message || "No se pudo guardar el relevamiento." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, survey: data }, { status: 201 });
}
