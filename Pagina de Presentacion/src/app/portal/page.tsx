import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth/profile";
import { supportWhatsAppUrl } from "@/lib/equipment/whatsapp";
import { getPortalSummary } from "@/lib/portal/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Portal de clientes",
  description: "Resumen del portal profesional de Techni Biomédica.",
};

export default async function PortalPage() {
  const profile = await getCurrentProfile();
  if (!profile) {
    return null;
  }

  const summary = await getPortalSummary(profile.id);

  return (
    <>
      <span className="section-kicker">PORTAL CLIENTES</span>
      <h1>
        Hola{profile.fullName ? `, ${profile.fullName}` : ""}
      </h1>
      <p className="portal-lead">
        {profile.organization ? `${profile.organization} · ` : null}
        Acá centralizás cotizaciones, documentación técnica y tu parque
        biomédico. Sin acceso al panel comercial interno.
      </p>

      <div className="portal-stats">
        <article className="portal-stat">
          <span>Solicitudes enviadas</span>
          <strong>{summary.quoteRequests}</strong>
        </article>
        <article className="portal-stat">
          <span>Presupuestos vigentes</span>
          <strong>{summary.activeQuotes}</strong>
        </article>
        <article className="portal-stat">
          <span>Equipos en Mi Parque</span>
          <strong>{summary.assets}</strong>
        </article>
      </div>

      <div className="portal-quick">
        <Link className="btn-navy" href="/equipamiento">
          Ver catálogo
        </Link>
        <Link className="btn-primary" href="/portal/proyectos">
          Nueva solicitud
        </Link>
        <a
          className="btn-secondary"
          href={supportWhatsAppUrl()}
          target="_blank"
          rel="noreferrer"
        >
          Soporte técnico WhatsApp
        </a>
      </div>
    </>
  );
}
