import { CONTACT } from "@/lib/constants";

export function ContactSection() {
  return (
    <section
      className="contact-close section-shell"
      id="contacto"
      aria-labelledby="contact-title"
    >
      <div className="contact-close-grid">
        <div>
          <h2 id="contact-title">
            ¿Necesitás asistencia
            <br />
            con un equipo?
          </h2>
          <p>
            Escribinos con marca, modelo y síntoma. Te orientamos con criterio
            técnico antes de proponer cualquier intervención.
          </p>
        </div>
        <div className="contact-close-actions">
          <a
            className="btn-solid"
            href={CONTACT.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp técnico
          </a>
          <a className="contact-line" href={CONTACT.emailHref}>
            <span className="mono">MAIL</span>
            {CONTACT.email}
          </a>
          <a
            className="contact-line"
            href={CONTACT.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="mono">IG</span>
            {CONTACT.instagramHandle}
          </a>
        </div>
      </div>
    </section>
  );
}
