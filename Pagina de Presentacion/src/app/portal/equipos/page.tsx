import type { Metadata } from "next";
import { getCurrentProfile } from "@/lib/auth/profile";
import { supportWhatsAppUrl } from "@/lib/equipment/whatsapp";
import { formatDate, listBiomedicalAssets } from "@/lib/portal/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Mi Parque Biomédico",
  description:
    "Equipos en mantenimiento con Techni Biomédica e historial de servicio.",
};

export default async function EquiposPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const assets = await listBiomedicalAssets(profile.id);

  return (
    <>
      <span className="section-kicker">PARQUE BIOMÉDICO</span>
      <h1>Mi Parque Biomédico</h1>
      <p className="portal-lead">
        Los equipos bajo mantenimiento o verificación con Techni Biomédica
        aparecen acá con su historial técnico.
      </p>

      {assets.length ? (
        assets.map((asset) => (
          <article key={asset.id} className="asset-card">
            <strong>{asset.name}</strong>
            <p className="portal-lead" style={{ marginBottom: 0 }}>
              {[asset.brand, asset.model, asset.serial_number]
                .filter(Boolean)
                .join(" · ") || "Sin datos de modelo"}
              {asset.location ? ` · ${asset.location}` : ""}
            </p>
            {asset.installed_at ? (
              <p className="portal-lead">
                Instalado: {formatDate(asset.installed_at)}
              </p>
            ) : null}
            {asset.notes ? <p className="portal-lead">{asset.notes}</p> : null}

            <ul className="service-list">
              {(asset.service_records ?? []).length ? (
                (asset.service_records ?? []).map((record) => (
                  <li key={record.id}>
                    <strong>{record.service_type}</strong>
                    {" · "}
                    {formatDate(record.performed_at)}
                    {record.summary ? ` — ${record.summary}` : ""}
                  </li>
                ))
              ) : (
                <li>Sin registros de servicio todavía.</li>
              )}
            </ul>
          </article>
        ))
      ) : (
        <div className="portal-empty">
          <p>
            Todavía no hay equipos vinculados a tu cuenta. Si ya trabajás con
            nuestro servicio técnico, pedí la vinculación o una verificación
            técnica y los cargamos con su historial y certificados.
          </p>
          <a
            className="btn-primary"
            href={supportWhatsAppUrl()}
            target="_blank"
            rel="noreferrer"
          >
            Solicitar vinculación / verificación
          </a>
        </div>
      )}
    </>
  );
}
