import { NextResponse } from "next/server";
import { isShareToken } from "@/lib/commercial/crm";
import type { QuoteRoiSnapshot } from "@/lib/commercial/crm";
import { buildQuotePdf } from "@/lib/commercial/quote-pdf";
import {
  getPublicQuoteByToken,
  hasRoiSnapshot,
} from "@/lib/commercial/quotes";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

type Ctx = { params: Promise<{ token: string }> };

export async function GET(request: Request, context: Ctx) {
  const { token: raw } = await context.params;
  const token = (raw || "").trim();

  if (!isShareToken(token)) {
    return NextResponse.json({ error: "No encontrada." }, { status: 404 });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(`propuesta-pdf:${ip}`, 30, 10 * 60);
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const quote = await getPublicQuoteByToken(token);
  if (!quote) {
    return NextResponse.json({ error: "No encontrada." }, { status: 404 });
  }

  const bytes = await buildQuotePdf({
    quoteNumber: quote.quote_number,
    accountName: quote.account?.name || "Cliente",
    accountOrg: quote.account?.organization,
    createdAt: new Date(quote.created_at).toLocaleDateString("es-AR"),
    validUntil: quote.valid_until
      ? new Date(quote.valid_until).toLocaleDateString("es-AR")
      : null,
    items: quote.items,
    financingTerms: quote.financing_terms,
    warrantyTerms: quote.warranty_terms,
    roiSnapshot: hasRoiSnapshot(quote.roi_snapshot)
      ? (quote.roi_snapshot as QuoteRoiSnapshot)
      : null,
  });

  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${quote.quote_number}.pdf"`,
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "private, no-store",
    },
  });
}
