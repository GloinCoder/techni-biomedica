import type { Metadata } from "next";
import { Suspense } from "react";
import { QuoteRequestForm } from "@/components/portal/QuoteRequestForm";
import { getCurrentProfile } from "@/lib/auth/profile";
import {
  formatDate,
  listCatalogForPortal,
  listQuoteRequests,
  quoteStatusLabel,
} from "@/lib/portal/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Mis proyectos",
  description: "Armá solicitudes de cotización desde el catálogo Techni Biomédica.",
};

type PageProps = {
  searchParams: Promise<{ add?: string }>;
};

function extractEquipmentNames(items: unknown): string {
  if (!items || typeof items !== "object") return "Sin equipos";
  const record = items as {
    equipment?: Array<{ name?: string }>;
  };
  if (Array.isArray(record.equipment) && record.equipment.length) {
    return record.equipment
      .map((item) => item.name)
      .filter(Boolean)
      .join(", ");
  }
  if (Array.isArray(items)) {
    return items
      .map((item) =>
        item && typeof item === "object" && "name" in item
          ? String((item as { name: string }).name)
          : null,
      )
      .filter(Boolean)
      .join(", ");
  }
  return "Sin equipos";
}

async function ProyectosContent({ searchParams }: PageProps) {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const params = await searchParams;
  const addSlug = params.add?.trim();
  const initialSlugs = addSlug ? [addSlug] : [];

  const [catalog, history] = await Promise.all([
    listCatalogForPortal(),
    listQuoteRequests(profile.id),
  ]);

  return (
    <>
      <span className="section-kicker">COTIZACIONES</span>
      <h1>Mis proyectos / Solicitar cotización</h1>
      <p className="portal-lead">
        Elegí uno o más equipos del catálogo, nombrá el proyecto y pedí
        financiación o visita técnica si lo necesitás.
      </p>

      <section className="portal-panel">
        <h2>Nueva solicitud</h2>
        <QuoteRequestForm catalog={catalog} initialSlugs={initialSlugs} />
      </section>

      <section className="portal-panel">
        <h2>Historial de solicitudes</h2>
        {history.length ? (
          <div className="history-list">
            {history.map((item) => (
              <article key={item.id} className="history-item">
                <strong>{item.project_name || "Proyecto sin nombre"}</strong>
                <span>{formatDate(item.created_at)}</span>
                <p>{extractEquipmentNames(item.items)}</p>
                {item.notes ? <p>{item.notes}</p> : null}
                <span className="status-pill">
                  {quoteStatusLabel(item.status)}
                </span>
              </article>
            ))}
          </div>
        ) : (
          <div className="portal-empty">
            <p>Todavía no enviaste solicitudes de cotización.</p>
          </div>
        )}
      </section>
    </>
  );
}

export default function ProyectosPage({ searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="portal-empty">
          <p>Cargando proyectos…</p>
        </div>
      }
    >
      <ProyectosContent searchParams={searchParams} />
    </Suspense>
  );
}
