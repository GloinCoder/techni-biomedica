import Link from "next/link";
import { CONTACT } from "@/lib/constants";

export function Hero() {
  return (
    <section className="hero-bleed" aria-labelledby="hero-title">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="hero-brand">Techni Biomédica</p>
          <div className="hero-rule" aria-hidden="true" />
          <h1 id="hero-title">
            Protegemos lo que
            <br />
            <em>salva vidas.</em>
          </h1>
          <p className="hero-description">
            Mantenimiento, verificación y reparación de equipamiento médico —
            con foco en rayos X — para que el equipo clínico opere sin
            interrupciones.
          </p>
          <p className="hero-subnote">
            Representantes oficiales de GBA y Tridiagnos. Base en Mendoza,
            cobertura en todo el país.
          </p>
          <div className="hero-actions">
            <a
              className="btn-solid"
              href={CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Hablar por WhatsApp
            </a>
            <Link className="btn-ghost" href="/equipamiento">
              Ver catálogo de equipos
            </Link>
          </div>
        </div>

        <aside className="hero-panel" aria-label="Indicadores de servicio">
          <header className="hero-panel-head">
            <span>División técnica</span>
            <span className="mono">TB · AR</span>
          </header>
          <dl className="hero-metrics">
            <div>
              <dt>Representación</dt>
              <dd>GBA &amp; Tridiagnos</dd>
            </div>
            <div>
              <dt>Cobertura</dt>
              <dd>Nacional</dd>
            </div>
            <div>
              <dt>Base operativa</dt>
              <dd>Mendoza · Cuyo</dd>
            </div>
            <div>
              <dt>Soporte</dt>
              <dd>Certificado en campo</dd>
            </div>
          </dl>
          <div className="hero-panel-foot">
            <span className="mono">RX · DR · QUIROFANO · ODONTO</span>
            <span>Servicio + Equipamiento</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
