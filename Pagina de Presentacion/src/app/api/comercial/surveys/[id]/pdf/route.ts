import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import { buildSurveyPdf } from "@/lib/commercial/quote-pdf";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Ctx) {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `comercial-survey-pdf:${auth.profile.id}:${ip}`,
    30,
    10 * 60,
  );
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const { id } = await context.params;
  const { data, error } = await auth.supabase
    .from("site_surveys")
    .select(
      `
      survey_data,
      created_at,
      account:accounts (
        name,
        city,
        contact_name
      )
    `,
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[comercial/surveys pdf]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "No encontrado." }, { status: 404 });
  }

  const accountRaw = data.account as
    | { name: string; city: string | null; contact_name: string | null }
    | { name: string; city: string | null; contact_name: string | null }[]
    | null;
  const account = Array.isArray(accountRaw) ? accountRaw[0] : accountRaw;
  const survey =
    data.survey_data && typeof data.survey_data === "object"
      ? (data.survey_data as Record<string, unknown>)
      : {};

  const bytes = await buildSurveyPdf({
    accountName: account?.name || "Institución",
    city: (survey.city as string) || account?.city,
    contactName: account?.contact_name,
    createdAt: new Date(data.created_at).toLocaleDateString("es-AR"),
    currentEquipment: survey.current_equipment as string | undefined,
    painPoints: survey.pain_points as string | undefined,
    roomDimensions: survey.room_dimensions as string | undefined,
    powerSupply: survey.power_supply as string | undefined,
    leadShieldingStatus: survey.lead_shielding_status as string | undefined,
    hasPacsDicom: Boolean(survey.has_pacs_dicom),
    recommendations: survey.recommendations as string | undefined,
  });

  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="relevamiento-${id.slice(0, 8)}.pdf"`,
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "private, no-store",
    },
  });
}
