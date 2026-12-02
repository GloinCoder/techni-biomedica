import Link from "next/link";
import type { ReactNode } from "react";

type Service = {
  number: string;
  title: string;
  description: string;
  icon: ReactNode;
  href?: string;
  cta?: string;
};

const services: Service[] = [
  {
    number: "01",
    title: "Reparación y mantenimiento",
    description:
      "Servicio preventivo y correctivo para que tus equipos estén listos cuando más se necesitan.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M18.5 4a8 8 0 0 0-9.9 10.1L4 18.7l9.3 9.3 4.6-4.6A8 8 0 0 0 28 13.5l-5.3 5.3-5.6-5.6L22.4 8A8 8 0 0 0 18.5 4Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="m7.5 22.5 2 2"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Verificación técnica",
    description:
      "Control y evaluación técnica con atención al detalle y compromiso con la seguridad.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M16 4 27 8v7c0 7-4.7 11.2-11 13-6.3-1.8-11-6-11-13V8l11-4Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="m11 16 3.2 3.2L21.5 12"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Componentes y asesoramiento",
    description:
      "Provisión de componentes y orientación comercial para encontrar la solución adecuada.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M5 8h22M8 16h16M12 24h8"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle
          cx="11"
          cy="8"
          r="3"
          fill="#101D33"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle
          cx="21"
          cy="16"
          r="3"
          fill="#101D33"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle
          cx="16"
          cy="24"
          r="3"
          fill="#101D33"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>
    ),
  },
  {
    number: "04",
    title: "Equipamiento médico y odontológico",
    description:
      "Representación oficial de GBA y Tridiagnos. Asesoramiento técnico, digitalización DR y puesta en marcha.",
    href: "/equipamiento",
    cta: "Ver catálogo",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M6 10h20v14H6V10Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M10 10V7.5A1.5 1.5 0 0 1 11.5 6h9A1.5 1.5 0 0 1 22 7.5V10"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M11 16h4M17 16h4M11 20h10"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

export function Services() {
  return (
    <section
      className="services section-wrap"
      id="servicios"
      aria-labelledby="services-title"
    >
      <div className="section-heading">
        <div>
          <span className="section-kicker">LO QUE HACEMOS</span>
          <h2 id="services-title">
            Tecnología médica,
            <br />
            <span>en buenas manos.</span>
          </h2>
        </div>
        <p>
          Servicio especializado para acompañar a quienes cuidan la salud, en
          cada etapa de la vida útil de sus equipos.
        </p>
      </div>
      <div className="service-grid">
        {services.map((service) => {
          const content = (
            <>
              <span className="service-number">{service.number}</span>
              <div className="service-icon" aria-hidden="true">
                {service.icon}
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              {service.cta ? (
                <span className="service-cta">
                  {service.cta} <span aria-hidden="true">→</span>
                </span>
              ) : null}
            </>
          );

          if (service.href) {
            return (
              <Link
                key={service.number}
                href={service.href}
                className="service-card service-card-link"
              >
                {content}
              </Link>
            );
          }

          return (
            <article key={service.number} className="service-card">
              {content}
            </article>
          );
        })}
      </div>
    </section>
  );
}
