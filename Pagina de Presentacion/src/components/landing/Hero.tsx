import Link from "next/link";
import { CONTACT } from "@/lib/constants";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <div className="eyebrow">
          <span className="status-dot" /> SERVICIO TÉCNICO BIOMÉDICO
        </div>
        <h1 id="hero-title">
          Protegemos lo que <span>salva vidas.</span>
        </h1>
        <p className="hero-description">
          Cuidamos la tecnología médica para que los profesionales de la salud
          puedan enfocarse en lo más importante: sus pacientes.
        </p>
        <p className="hero-subnote">
          Además, somos representantes oficiales de equipamiento de diagnóstico
          por imágenes y odontología (GBA y Tridiagnos).
        </p>
        <div className="hero-actions">
          <a
            className="button button-primary"
            href={CONTACT.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.5 11.7a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.4Z" />
              <path d="M8.8 8.1c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4 0 .6l-.5.7c-.2.2-.2.4 0 .6.5.8 1.2 1.5 2 2 .2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.7-.1l1.6.8c.3.1.4.3.4.5 0 .3-.2 1.1-.7 1.5-.5.5-1.2.7-2 .6-1-.2-2.2-.7-3.5-1.8-1.1-1-2-2.1-2.4-3.2-.4-1.1-.1-2 .3-2.6.2-.2.4-.3.4-.3Z" />
            </svg>
            Hablemos por WhatsApp
            <span aria-hidden="true">↗</span>
          </a>
          <Link className="button button-secondary" href="/equipamiento">
            Ver catálogo de equipos
            <span aria-hidden="true">→</span>
          </Link>
          <a className="text-link" href={CONTACT.emailHref}>
            Escribinos por email <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="hero-note">
          <span className="note-line" aria-hidden="true" />
          <span>Atención técnica en Mendoza y en todo el país</span>
        </div>
      </div>

      <div
        className="hero-art"
        aria-label="Ilustración de equipamiento médico"
        role="img"
      >
        <div className="art-orbit orbit-one" />
        <div className="art-orbit orbit-two" />
        <div className="art-cross cross-one" aria-hidden="true">
          +
        </div>
        <div className="art-cross cross-two" aria-hidden="true">
          +
        </div>
        <div className="art-caption">
          <span className="caption-pulse" /> TECNOLOGÍA QUE CUIDA
        </div>
        <svg
          className="scanner"
          viewBox="0 0 500 460"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="screen"
              x1="143"
              y1="66"
              x2="355"
              y2="242"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#213856" />
              <stop offset="1" stopColor="#0C192C" />
            </linearGradient>
            <linearGradient
              id="body"
              x1="138"
              y1="254"
              x2="362"
              y2="405"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#F8FAFC" />
              <stop offset="1" stopColor="#B9C8D8" />
            </linearGradient>
            <linearGradient
              id="red-accent"
              x1="130"
              y1="0"
              x2="371"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#EF3449" />
              <stop offset="1" stopColor="#A80F24" />
            </linearGradient>
          </defs>
          <ellipse
            cx="249"
            cy="427"
            rx="162"
            ry="15"
            fill="#020914"
            fillOpacity=".4"
          />
          <path
            d="M130 84c0-11 9-20 20-20h200c11 0 20 9 20 20v132c0 11-9 20-20 20H150c-11 0-20-9-20-20V84Z"
            fill="#D9E2EB"
          />
          <path
            d="M141 83c0-7 6-13 13-13h192c7 0 13 6 13 13v126c0 7-6 13-13 13H154c-7 0-13-6-13-13V83Z"
            fill="#07111F"
          />
          <rect x="151" y="82" width="198" height="112" rx="5" fill="url(#screen)" />
          <path
            d="M162 169c21-3 25-16 39-16 16 0 18 18 37 18 18 0 22-38 40-38 15 0 18 21 31 21 10 0 15-8 29-8"
            stroke="#52D4D5"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path d="M162 177h176" stroke="#60738A" strokeOpacity=".5" />
          <path
            d="M162 103h39M162 112h25M314 102h25M314 111h25"
            stroke="#91A4BA"
            strokeOpacity=".65"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="337" cy="203" r="3" fill="#35D4BB" />
          <path d="M234 236h52l12 29h-76l12-29Z" fill="#AEBECD" />
          <path
            d="M185 264h151l37 33v75c0 9-7 16-16 16H164c-9 0-16-7-16-16v-75l37-33Z"
            fill="url(#body)"
          />
          <path d="M185 264h151l23 24H162l23-24Z" fill="#F9FBFD" />
          <path d="M202 290h118v46H202v-46Z" fill="#D6E0E9" />
          <rect x="213" y="297" width="96" height="32" rx="5" fill="#25364B" />
          <path
            d="M224 313h12l6-8 8 15 8-11 5 4h35"
            stroke="#62D4D0"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M177 350h165v8H177v-8Z" fill="#A7B6C5" />
          <circle cx="190" cy="369" r="5" fill="#76889B" />
          <circle cx="213" cy="369" r="5" fill="#76889B" />
          <circle cx="236" cy="369" r="5" fill="#76889B" />
          <circle cx="259" cy="369" r="5" fill="#76889B" />
          <circle cx="282" cy="369" r="5" fill="#76889B" />
          <circle cx="305" cy="369" r="5" fill="#76889B" />
          <path
            d="M346 283c28 4 41 19 41 40v31"
            stroke="#E3EAF1"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M387 354v20c0 15-12 27-27 27h-17"
            stroke="#A8B7C7"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M164 394v14M337 394v14"
            stroke="#AEBECD"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M132 118c-15 2-23 13-23 28v96"
            stroke="#D7E1EB"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M106 240v14"
            stroke="url(#red-accent)"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M120 32v26M107 45h26"
            stroke="#E22B40"
            strokeOpacity=".8"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="378" cy="114" r="4" fill="#E22B40" />
          <circle cx="392" cy="114" r="4" fill="#E22B40" fillOpacity=".55" />
          <circle cx="406" cy="114" r="4" fill="#E22B40" fillOpacity=".3" />
        </svg>
        <div className="art-tag">
          <span className="tag-icon">+</span>
          <span>
            Precisión técnica
            <br />
            <strong>en cada detalle</strong>
          </span>
        </div>
      </div>

      <div className="hero-bottom">
        <div className="trust-item">
          <span className="trust-icon">01</span>
          <span>Experiencia técnica</span>
        </div>
        <span className="trust-divider" aria-hidden="true" />
        <div className="trust-item">
          <span className="trust-icon">02</span>
          <span>Compromiso con la salud</span>
        </div>
        <span className="trust-divider" aria-hidden="true" />
        <div className="trust-item">
          <span className="trust-icon">03</span>
          <span>Respuesta en todo el país</span>
        </div>
      </div>
    </section>
  );
}
