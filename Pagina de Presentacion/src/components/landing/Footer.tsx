import Image from "next/image";
import Link from "next/link";
import { CONTACT } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <Link
          className="footer-brand"
          href="/#inicio"
          aria-label="Techni Biomédica, inicio"
        >
          <Image
            src="/assets/logo-techni-biomedica.png"
            alt=""
            width={200}
            height={50}
          />
        </Link>
        <p className="footer-copy">
          Servicio técnico biomédico y representación de equipamiento de
          diagnóstico. Mendoza · Argentina.
        </p>
        <div className="footer-meta">
          <span className="mono">© 2026</span>
          <a
            href={CONTACT.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
        </div>
      </div>
    </footer>
  );
}
