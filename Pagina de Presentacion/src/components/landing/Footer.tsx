import Image from "next/image";
import Link from "next/link";
import { CONTACT } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="site-footer">
      <Link
        className="footer-brand"
        href="/#inicio"
        aria-label="Techni Biomédica, inicio"
      >
        <Image
          src="/assets/logo-techni-biomedica.png"
          alt=""
          width={252}
          height={62}
        />
      </Link>
      <span>
        © 2026 Techni Biomédica. Protegemos lo que salva vidas.
      </span>
      <a
        href={CONTACT.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        Instagram <span aria-hidden="true">↗</span>
      </a>
    </footer>
  );
}
