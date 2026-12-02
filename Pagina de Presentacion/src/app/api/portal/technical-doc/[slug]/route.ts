import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/profile";
import { buildPreinstallChecklistPdf } from "@/lib/equipment/pdf";
import { getPublicEquipmentBySlug } from "@/lib/equipment/queries";
import { isSupabaseConfigured } from "@/lib/env";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

function storagePathFromUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (!trimmed.includes("://") && !trimmed.startsWith("/")) {
    return trimmed.replace(/^technical-docs\//, "");
  }

  try {
    const url = new URL(trimmed);
    const marker = "/technical-docs/";
    const index = url.pathname.indexOf(marker);
    if (index >= 0) {
      return decodeURIComponent(url.pathname.slice(index + marker.length));
    }
  } catch {
    return null;
  }

  return null;
}

export async function GET(request: Request, context: RouteContext) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Servicio no disponible." },
      { status: 503 },
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const { slug } = await context.params;
  const ip = getClientIp(request);
  const limit = await checkRateLimit(
    `technical-doc:${user.id}:${ip}`,
    20,
    10 * 60,
  );
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  const equipment = await getPublicEquipmentBySlug(slug);
  if (!equipment) {
    return NextResponse.json({ error: "Equipo no encontrado." }, { status: 404 });
  }

  const supabase = await createClient();
  const authCheck = await supabase.auth.getUser();
  if (authCheck.error || !authCheck.data.user) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const storagePath = equipment.preinstall_doc_url
    ? storagePathFromUrl(equipment.preinstall_doc_url)
    : null;

  if (storagePath) {
    const { data, error } = await supabase.storage
      .from("technical-docs")
      .createSignedUrl(storagePath, 60);

    if (!error && data?.signedUrl) {
      return NextResponse.json({
        url: data.signedUrl,
        expiresIn: 60,
        source: "storage",
      });
    }
  }

  try {
    const bytes = await buildPreinstallChecklistPdf(equipment);
    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="preinstalacion-${equipment.slug}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("[technical-doc]", error);
    return NextResponse.json(
      { error: "No se pudo generar la documentación." },
      { status: 500 },
    );
  }
}
