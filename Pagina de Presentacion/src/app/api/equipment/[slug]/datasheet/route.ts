import { NextResponse } from "next/server";
import { buildDatasheetPdf } from "@/lib/equipment/pdf";
import { getPublicEquipmentBySlug } from "@/lib/equipment/queries";
import { isSupabaseConfigured } from "@/lib/env";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Catálogo no disponible en este entorno." },
      { status: 503 },
    );
  }

  const { slug } = await context.params;
  const ip = getClientIp(request);
  const limit = await checkRateLimit(`datasheet:ip:${ip}`, 20, 10 * 60);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  const equipment = await getPublicEquipmentBySlug(slug);
  if (!equipment) {
    return NextResponse.json({ error: "Equipo no encontrado." }, { status: 404 });
  }

  try {
    const bytes = await buildDatasheetPdf(equipment);
    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="ficha-${equipment.slug}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("[datasheet]", error);
    return NextResponse.json(
      { error: "No se pudo generar la ficha técnica." },
      { status: 500 },
    );
  }
}
