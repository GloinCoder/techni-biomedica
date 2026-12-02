import { CONTACT } from "@/lib/constants";

export function Coverage() {
  return (
    <section
      className="coverage-report"
      id="cobertura"
      aria-labelledby="coverage-title"
    >
      <div className="coverage-report-inner">
        <div className="coverage-copy">
          <h2 id="coverage-title">
            Presencia técnica
            <br />
            donde opera el equipo.
          </h2>
          <p>
            Base en Mendoza con despliegue en Cuyo y soporte en todo el país.
            Misma referencia comercial y técnica para servicio de campo y
            proyectos de equipamiento.
          </p>
          <a
            className="btn-solid"
            href={CONTACT.whatsappServiceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Consultar por un equipo
          </a>
        </div>

        <div className="coverage-table" role="list">
          <div className="coverage-row" role="listitem">
            <span className="mono">A</span>
            <div>
              <strong>Mendoza</strong>
              <p>Atención local, stock técnico y respuesta rápida en Cuyo.</p>
            </div>
          </div>
          <div className="coverage-row" role="listitem">
            <span className="mono">B</span>
            <div>
              <strong>GBA &amp; Tridiagnos</strong>
              <p>
                Representación oficial para rayos X, alta complejidad y
                odontología.
              </p>
            </div>
          </div>
          <div className="coverage-row" role="listitem">
            <span className="mono">C</span>
            <div>
              <strong>Argentina</strong>
              <p>
                Instalación, capacitación y servicio técnico con cobertura
                nacional.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
