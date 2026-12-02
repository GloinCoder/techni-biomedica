import Link from "next/link";
import { Footer } from "@/components/landing/Footer";
import { SiteHeader } from "@/components/landing/SiteHeader";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="not-found">
        <div>
          <span className="section-kicker">ERROR 404</span>
          <h1>
            Página no <span>encontrada</span>
          </h1>
          <p>
            El enlace no existe o fue movido. Volvé al inicio o escribinos si
            necesitás ayuda.
          </p>
          <div
            className="placeholder-actions"
            style={{ justifyContent: "center" }}
          >
            <Link className="button button-primary" href="/">
              Ir al inicio
            </Link>
            <Link className="button button-outline" href="/#contacto">
              Contactanos <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
