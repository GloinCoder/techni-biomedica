import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { Footer } from "@/components/landing/Footer";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { getSafeRedirectPath } from "@/lib/security/redirect";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description:
    "Registrate para descargar planos de pre-instalación, armar solicitudes de cotización y acceder a tu historial técnico.",
};

type RegistroContentProps = {
  searchParams: Promise<{ next?: string }>;
};

function AuthAside() {
  return (
    <aside className="auth-aside">
      <div>
        <p className="mono" style={{ color: "rgba(255,255,255,0.45)" }}>
          Alta profesional
        </p>
        <h2>
          Para clínicas y
          <br />
          jefaturas de servicio.
        </h2>
        <p>
          Una cuenta institucional para evaluar equipos, descargar
          pre-instalación y avanzar propuestas con el equipo técnico-comercial.
        </p>
      </div>
      <ul className="auth-aside-list">
        <li>
          <span className="mono">01</span>
          Documentación de pre-instalación
        </li>
        <li>
          <span className="mono">02</span>
          Armado de solicitudes desde el catálogo
        </li>
        <li>
          <span className="mono">03</span>
          Seguimiento de presupuestos compartidos
        </li>
      </ul>
    </aside>
  );
}

async function RegistroContent({ searchParams }: RegistroContentProps) {
  const params = await searchParams;
  const nextPath = getSafeRedirectPath(params.next, "/portal");

  return (
    <section className="auth-shell" aria-labelledby="registro-title">
      <h1 id="registro-title">Alta de cuenta profesional</h1>
      <p className="auth-lead">
        Para clínicas, odontólogos y centros de imágenes que necesitan
        documentación técnica y seguimiento comercial con Techni Biomédica.
      </p>
      <ul className="auth-benefits">
        <li>Descarga de planos y documentación de pre-instalación.</li>
        <li>Armado de solicitudes de cotización desde el catálogo.</li>
        <li>Acceso a presupuestos compartidos e historial técnico.</li>
      </ul>
      <RegisterForm nextPath={nextPath} />
    </section>
  );
}

export default function RegistroPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <>
      <SiteHeader />
      <main className="auth-split">
        <AuthAside />
        <div className="auth-main">
          <Suspense
            fallback={
              <section className="auth-shell" aria-labelledby="registro-title">
                <h1 id="registro-title">Alta de cuenta profesional</h1>
                <p className="auth-lead">Cargando…</p>
              </section>
            }
          >
            <RegistroContent searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
