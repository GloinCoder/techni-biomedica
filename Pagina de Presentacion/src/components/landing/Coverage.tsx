import { CONTACT } from "@/lib/constants";

export function Coverage() {
  return (
    <section className="coverage" id="cobertura" aria-labelledby="coverage-title">
      <div className="coverage-inner">
        <div className="coverage-copy">
          <span className="section-kicker">CERCA TUYO, EN TODO EL PAÍS</span>
          <h2 id="coverage-title">
            Donde nos necesitás,
            <br />
            <span>ahí estamos.</span>
          </h2>
          <p>
            Con base en Mendoza, acompañamos a instituciones de salud en todo el
            país con experiencia técnica y atención cercana.
          </p>
          <a
            className="button button-outline"
            href={CONTACT.whatsappServiceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Consultá por tu equipo <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="coverage-points">
          <div className="coverage-point">
            <span className="point-marker" aria-hidden="true" />
            <div>
              <strong>Mendoza</strong>
              <span>Atención local y regional</span>
            </div>
          </div>
          <div className="coverage-point">
            <span className="point-marker point-marker-red" aria-hidden="true" />
            <div>
              <strong>GBA &amp; Tridiagnos</strong>
              <span>
                Representación oficial de equipos de rayos X, alta complejidad y
                odontología
              </span>
            </div>
          </div>
          <div className="coverage-point">
            <span className="point-marker point-marker-light" aria-hidden="true" />
            <div>
              <strong>Argentina</strong>
              <span>Soporte técnico y provisión en todo el país</span>
            </div>
          </div>
          <div className="coverage-map">
            <svg
              viewBox="0 0 120 175"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M105.9 123 107.8 91.5 102.1 77.5 103.1 67.6 94.1 51.6 88.1 14.8 77.7 14.6 73.4 10.1 56.1 18.4 45.8 8 34.3 16.4 19.1 19.7 25.2 35.3 23.5 44.2 31.2 47.7 29.6 71.7 12.2 103.8 17.2 120.1 15.4 128.3 32.4 154 47.3 156.6 49.7 161.2 68.1 167 68.2 122.9 105.9 123Z"
                fill="#74849A"
                fillOpacity=".08"
                stroke="#9EACC0"
                strokeOpacity=".68"
                strokeWidth="1.5"
                strokeDasharray="1 4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="52.2" cy="34.6" r="3" fill="#E52D43" />
              <circle
                cx="52.2"
                cy="34.6"
                r="8"
                stroke="#E52D43"
                strokeOpacity=".55"
              />
            </svg>
            <span className="map-label map-label-mendoza">MENDOZA</span>
          </div>
        </div>
      </div>
    </section>
  );
}
