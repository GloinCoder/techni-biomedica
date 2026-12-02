import { CONTACT } from "@/lib/constants";

export function ContactSection() {
  return (
    <section
      className="contact section-wrap"
      id="contacto"
      aria-labelledby="contact-title"
    >
      <div>
        <span className="section-kicker">ESTAMOS PARA AYUDARTE</span>
        <h2 id="contact-title">
          ¿Necesitás asistencia
          <br />
          con un equipo?
        </h2>
        <p>Contanos qué necesitás. Nuestro equipo te va a orientar.</p>
      </div>
      <div className="contact-actions">
        <a
          className="button button-primary"
          href={CONTACT.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp <span aria-hidden="true">↗</span>
        </a>
        <a className="contact-detail" href={CONTACT.emailHref}>
          <span className="contact-detail-icon" aria-hidden="true">
            ✉
          </span>
          {CONTACT.email}
        </a>
        <a
          className="contact-detail"
          href={CONTACT.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="contact-detail-icon" aria-hidden="true">
            ◎
          </span>
          {CONTACT.instagramHandle}
        </a>
      </div>
    </section>
  );
}
