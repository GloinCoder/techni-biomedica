import Link from "next/link";

const services = [
  {
    number: "01",
    title: "Reparación y mantenimiento",
    description:
      "Preventivo y correctivo sobre generadores, salas fijas, móviles y sistemas digitales. Diagnóstico en sitio y puesta a punto.",
  },
  {
    number: "02",
    title: "Verificación técnica",
    description:
      "Control de dosis, estabilidad y seguridad operativa. Informes claros para ingeniería clínica y jefatura de servicio.",
  },
  {
    number: "03",
    title: "Componentes y asesoramiento",
    description:
      "Repuestos, orientación de upgrade y definición de alcance técnico antes de invertir en obra o digitalización.",
  },
  {
    number: "04",
    title: "Equipamiento médico y odontológico",
    description:
      "Líneas GBA y Tridiagnos: salas de rayos X, paneles DR, arcos en C, mamografía e intraoral con instalación y capacitación.",
    href: "/equipamiento",
    cta: "Abrir catálogo técnico",
  },
] as const;

export function Services() {
  return (
    <section
      className="services-arch section-shell"
      id="servicios"
      aria-labelledby="services-title"
    >
      <header className="section-head">
        <h2 id="services-title">
          Tecnología médica
          <br />
          en manos técnicas.
        </h2>
        <p>
          Un solo equipo para el ciclo completo del equipamiento: servicio de
          campo, verificación y representación comercial con respaldo local.
        </p>
      </header>

      <div className="service-arch-grid">
        {services.map((service) => {
          const inner = (
            <>
              <span className="mono service-idx">{service.number}</span>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              {"cta" in service && service.cta ? (
                <span className="service-link">
                  {service.cta} <span aria-hidden="true">→</span>
                </span>
              ) : null}
            </>
          );

          if ("href" in service && service.href) {
            return (
              <Link
                key={service.number}
                href={service.href}
                className="service-cell service-cell-link"
              >
                {inner}
              </Link>
            );
          }

          return (
            <article key={service.number} className="service-cell">
              {inner}
            </article>
          );
        })}
      </div>
    </section>
  );
}
