import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { Footer } from "@/components/landing/Footer";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { getSafeRedirectPath } from "@/lib/security/redirect";

export const metadata: Metadata = {
  title: "Ingresar",
  description: "Acceso al portal de clientes de Techni Biomédica.",
};

type LoginContentProps = {
  searchParams: Promise<{ next?: string; error?: string }>;
};

function AuthAside() {
  return (
    <aside className="auth-aside">
      <div>
        <p className="mono" style={{ color: "rgba(255,255,255,0.45)" }}>
          Portal clientes
        </p>
        <h2>
          Documentación técnica
          <br />
          y seguimiento comercial.
        </h2>
        <p>
          Accedé a fichas, planos de pre-instalación y el estado de tus
          solicitudes con Techni Biomédica.
        </p>
      </div>
      <ul className="auth-aside-list">
        <li>
          <span className="mono">01</span>
          Planos y documentación de sala
        </li>
        <li>
          <span className="mono">02</span>
          Solicitudes de cotización
        </li>
        <li>
          <span className="mono">03</span>
          Historial de presupuestos
        </li>
      </ul>
    </aside>
  );
}

async function LoginContent({ searchParams }: LoginContentProps) {
  const params = await searchParams;
  const nextPath = getSafeRedirectPath(params.next, "/portal");
  const showCallbackError = params.error === "auth_callback";

  return (
    <section className="auth-shell" aria-labelledby="login-title">
      <h1 id="login-title">Ingresá al portal</h1>
      <p className="auth-lead">
        Usuario o email institucional. Acceso a documentación técnica y
        solicitudes de cotización.
      </p>
      {showCallbackError ? (
        <p className="auth-error">
          No pudimos validar el enlace de autenticación. Solicitá uno nuevo o
          intentá ingresar de nuevo.
        </p>
      ) : null}
      <LoginForm nextPath={nextPath} />
    </section>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  return (
    <>
      <SiteHeader />
      <main className="auth-split">
        <AuthAside />
        <div className="auth-main">
          <Suspense
            fallback={
              <section className="auth-shell" aria-labelledby="login-title">
                <h1 id="login-title">Ingresá al portal</h1>
                <p className="auth-lead">Cargando…</p>
              </section>
            }
          >
            <LoginContent searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
