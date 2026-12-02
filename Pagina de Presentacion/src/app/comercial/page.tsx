import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/require-admin";
import {
  extractEquipmentFromItems,
  formatDateTime,
  formatUsd,
  getDashboardKpis,
  listFollowupsDue,
  listRecentQuoteRequests,
  listRecentlyViewedQuotes,
} from "@/lib/commercial/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Comercial",
  description: "Dashboard ejecutivo del panel comercial Techni Biomédica.",
  robots: { index: false, follow: false },
};

export default async function ComercialDashboardPage() {
  const { supabase } = await requireAdminPage("/comercial");
  const [kpis, recent, followups, viewedQuotes] = await Promise.all([
    getDashboardKpis(supabase),
    listRecentQuoteRequests(supabase, 6),
    listFollowupsDue(supabase),
    listRecentlyViewedQuotes(supabase, 6),
  ]);

  return (
    <>
      <p className="comercial-kicker">Resumen ejecutivo</p>
      <h1>Panel comercial</h1>
      <p className="comercial-lead">
        Visión de catálogo, solicitudes de clientes y pipeline. Los costos y
        comisiones solo viven en este módulo admin.
      </p>

      <div className="kpi-grid">
        <article className="kpi-card">
          <span>Equipos publicados</span>
          <strong>{kpis.publishedEquipment}</strong>
          <em>Total en catálogo: {kpis.totalEquipment}</em>
        </article>
        <article className="kpi-card">
          <span>Solicitudes pendientes</span>
          <strong>{kpis.pendingRequests}</strong>
          <em>Clientes registrados vía portal</em>
        </article>
        <article className="kpi-card">
          <span>Pipeline activo</span>
          <strong>{formatUsd(kpis.pipelineUsd)}</strong>
          <em>Oportunidades abiertas</em>
        </article>
        <article className="kpi-card">
          <span>Seguimientos hoy / vencidos</span>
          <strong>{kpis.followUpsDue}</strong>
          <em>
            <Link href="/comercial/crm" style={{ color: "inherit" }}>
              Ir al CRM
            </Link>
          </em>
        </article>
      </div>

      <div className="panel-grid" style={{ marginBottom: 12 }}>
        <section className="panel-card">
          <h2>Seguimientos vencidos / para hoy</h2>
          {followups.length ? (
            <ul className="alert-list">
              {followups.map((row) => (
                <li
                  key={row.id}
                  className={
                    row.tone === "overdue" ? "alert-overdue" : "alert-today"
                  }
                >
                  <div>
                    <strong>{row.title}</strong>
                    <div>
                      {row.account_name || "Sin cuenta"} · {row.next_followup_date}
                    </div>
                  </div>
                  <Link className="btn-com-ghost" href="/comercial/crm">
                    Abrir CRM
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-com">Sin seguimientos pendientes.</div>
          )}
        </section>

        <section className="panel-card">
          <h2>Actividad de propuestas</h2>
          {viewedQuotes.length ? (
            <ul className="alert-list">
              {viewedQuotes.map((row) => (
                <li key={row.id} className="alert-viewed">
                  <div>
                    <strong>{row.quote_number}</strong>
                    <div>
                      {row.account_name || "Cliente"} · Visto{" "}
                      {formatDateTime(row.viewed_at)}
                    </div>
                  </div>
                  <Link
                    className="btn-com-ghost"
                    href={`/comercial/cotizador/${row.id}`}
                  >
                    Ver
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-com">
              Todavía no hay lecturas de propuestas.
            </div>
          )}
        </section>
      </div>

      <div className="panel-grid">
        <section className="panel-card">
          <h2>Últimas solicitudes recibidas</h2>
          {recent.length ? (
            <div className="table-wrap">
              <table className="comercial-table">
                <thead>
                  <tr>
                    <th>Cliente</th>
                    <th>Proyecto</th>
                    <th>Estado</th>
                    <th>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <strong>
                          {row.profile?.full_name || "Sin nombre"}
                        </strong>
                        <div>
                          {row.profile?.organization || "Sin organización"}
                        </div>
                        <div style={{ color: "#8fa0b5", fontSize: 12 }}>
                          {extractEquipmentFromItems(row.items)
                            .map((item) => item.name)
                            .filter(Boolean)
                            .slice(0, 2)
                            .join(" · ") || "Sin equipos"}
                        </div>
                      </td>
                      <td>{row.project_name || "—"}</td>
                      <td>
                        <span
                          className={`status-chip${
                            row.status === "pendiente" ||
                            row.status === "submitted"
                              ? " warn"
                              : ""
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td>{formatDateTime(row.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-com">Todavía no hay solicitudes.</div>
          )}
          <div style={{ marginTop: 12 }}>
            <Link className="btn-com-ghost" href="/comercial/solicitudes">
              Gestionar solicitudes
            </Link>
          </div>
        </section>

        <section className="panel-card">
          <h2>Acciones rápidas</h2>
          <div className="quick-actions">
            <Link className="btn-com" href="/comercial/cotizador/nuevo">
              Nueva cotización
            </Link>
            <Link className="btn-com-ghost" href="/comercial/crm">
              Abrir CRM
            </Link>
            <Link className="btn-com-ghost" href="/comercial/relevamiento">
              Nuevo relevamiento
            </Link>
            <Link className="btn-com-ghost" href="/comercial/roi">
              Abrir Simulador ROI
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
