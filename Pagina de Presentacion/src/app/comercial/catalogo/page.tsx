import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/require-admin";
import { formatUsd, listCatalogAdmin } from "@/lib/commercial/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Catálogo y precios",
  robots: { index: false, follow: false },
};

export default async function CatalogoPage() {
  const { supabase } = await requireAdminPage("/comercial/catalogo");
  const rows = await listCatalogAdmin(supabase);

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          alignItems: "end",
          flexWrap: "wrap",
        }}
      >
        <div>
          <p className="comercial-kicker">ABM interno</p>
          <h1>Catálogo y precios</h1>
          <p className="comercial-lead">
            Equipos publicados y borradores con precio lista, costo y comisión
            estimada. Visible solo para admin.
          </p>
        </div>
        <Link className="btn-com" href="/comercial/catalogo/nuevo">
          Nuevo equipo
        </Link>
      </div>

      {rows.length ? (
        <div className="table-wrap">
          <table className="comercial-table">
            <thead>
              <tr>
                <th>Equipo</th>
                <th>Estado</th>
                <th>Lista USD</th>
                <th>Costo USD</th>
                <th>Margen / Comisión</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.name}</strong>
                    <div style={{ color: "#8fa0b5" }}>
                      {row.brand} · {row.specialty || "—"} ·{" "}
                      {row.modality || "—"}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`status-chip${row.is_published ? "" : " warn"}`}
                    >
                      {row.is_published ? "Publicado" : "Borrador"}
                    </span>
                  </td>
                  <td>{formatUsd(row.list_price_usd)}</td>
                  <td>{formatUsd(row.cost_price_usd)}</td>
                  <td>
                    {formatUsd(row.margin_usd)}
                    <div style={{ color: "#8fa0b5", fontSize: 12 }}>
                      Comisión {formatUsd(row.commission_usd)} (
                      {row.commission_percent ?? 0}%)
                    </div>
                  </td>
                  <td>
                    <Link
                      className="btn-com-ghost"
                      href={`/comercial/catalogo/${row.id}`}
                    >
                      Editar
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-com">No hay equipos cargados.</div>
      )}
    </>
  );
}
