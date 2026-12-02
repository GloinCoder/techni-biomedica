import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth/profile";
import {
  formatDate,
  formatUsd,
  listClientQuotes,
  quoteStatusLabel,
} from "@/lib/portal/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Mis presupuestos",
  description: "Presupuestos formales asignados a tu cuenta Techni Biomédica.",
};

function itemCount(items: unknown): number {
  if (Array.isArray(items)) return items.length;
  if (items && typeof items === "object" && Array.isArray((items as { lines?: unknown[] }).lines)) {
    return (items as { lines: unknown[] }).lines.length;
  }
  if (items && typeof items === "object" && Array.isArray((items as { equipment?: unknown[] }).equipment)) {
    return (items as { equipment: unknown[] }).equipment.length;
  }
  return 0;
}

export default async function PresupuestosPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const quotes = await listClientQuotes(profile.id);

  return (
    <>
      <span className="section-kicker">PRESUPUESTOS</span>
      <h1>Mis presupuestos</h1>
      <p className="portal-lead">
        Acá aparecen los presupuestos formales que el equipo comercial te
        asigna. Los precios internos de catálogo nunca se exponen en el portal
        público.
      </p>

      {quotes.length ? (
        <div className="history-list">
          {quotes.map((quote) => (
            <article key={quote.id} className="history-item">
              <strong>{quote.quote_number}</strong>
              <span>
                Creado {formatDate(quote.created_at)} · Válido hasta{" "}
                {formatDate(quote.valid_until)}
              </span>
              <p>
                {itemCount(quote.items)} ítem(s) · Total{" "}
                {formatUsd(quote.total_usd)}
              </p>
              {quote.financing_terms ? <p>{quote.financing_terms}</p> : null}
              <span className="status-pill">
                {quoteStatusLabel(quote.status)}
              </span>
            </article>
          ))}
        </div>
      ) : (
        <div className="portal-empty">
          <p>
            Todavía no recibiste presupuestos formales. Armá una solicitud desde
            el catálogo y el equipo comercial te responde con una propuesta.
          </p>
          <Link className="btn-primary" href="/portal/proyectos">
            Armar solicitud
          </Link>
        </div>
      )}
    </>
  );
}
