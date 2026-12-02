import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";
import type { QuoteItem, QuoteRoiSnapshot } from "@/lib/commercial/crm";
import { buildQuotePdf } from "@/lib/commercial/quote-pdf";
import { hasRoiSnapshot } from "@/lib/commercial/quotes";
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
    `comercial-quotes-pdf:${auth.profile.id}:${ip}`,
    30,
    10 * 60,
  );
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const { id } = await context.params;
  const { data, error } = await auth.supabase
    .from("quotes")
    .select(
      `
      quote_number,
      items,
      financing_terms,
      warranty_terms,
      roi_snapshot,
      valid_until,
      created_at,
      account:accounts ( name, organization )
    `,
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[comercial/quotes pdf]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "No encontrada." }, { status: 404 });
  }

  const accountRaw = data.account as
    | { name: string; organization: string | null }
    | { name: string; organization: string | null }[]
    | null;
  const account = Array.isArray(accountRaw) ? accountRaw[0] : accountRaw;

  const bytes = await buildQuotePdf({
    quoteNumber: data.quote_number,
    accountName: account?.name || "Cliente",
    accountOrg: account?.organization,
    createdAt: new Date(data.created_at).toLocaleDateString("es-AR"),
    validUntil: data.valid_until
      ? new Date(data.valid_until).toLocaleDateString("es-AR")
      : null,
    items: (Array.isArray(data.items) ? data.items : []) as QuoteItem[],
    financingTerms: data.financing_terms,
    warrantyTerms: data.warranty_terms,
    roiSnapshot: hasRoiSnapshot(data.roi_snapshot)
      ? (data.roi_snapshot as QuoteRoiSnapshot)
      : null,
  });

  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${data.quote_number}.pdf"`,
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "private, no-store",
    },
  });
}
