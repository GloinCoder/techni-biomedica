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

async function RegistroContent({ searchParams }: RegistroContentProps) {
  const params = await searchParams;
  const nextPath = getSafeRedirectPath(params.next, "/portal");

  return (
    <section className="auth-shell" aria-labelledby="registro-title">
      <span className="section-kicker">ALTA PROFESIONAL</span>
      <h1 id="registro-title">Creá tu cuenta profesional</h1>
      <p className="auth-lead">
        Pensado para clínicas, odontólogos y equipos de diagnóstico por imágenes
        que necesitan acompañamiento técnico y comercial. Crear la cuenta toma
        menos de 20 segundos.
      </p>
      <ul className="auth-benefits">
        <li>Descarga de planos y documentación de pre-instalación.</li>
        <li>Armado de solicitudes de cotización desde el catálogo.</li>
        <li>
          Acceso a presupuestos compartidos e historial de servicio técnico.
        </li>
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
      <main>
        <Suspense
          fallback={
            <section className="auth-shell" aria-labelledby="registro-title">
              <span className="section-kicker">ALTA PROFESIONAL</span>
              <h1 id="registro-title">Creá tu cuenta profesional</h1>
              <p className="auth-lead">Cargando…</p>
            </section>
          }
        >
          <RegistroContent searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
