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

async function LoginContent({ searchParams }: LoginContentProps) {
  const params = await searchParams;
  const nextPath = getSafeRedirectPath(params.next, "/portal");
  const showCallbackError = params.error === "auth_callback";

  return (
    <section className="auth-shell" aria-labelledby="login-title">
      <span className="section-kicker">ACCESO CLIENTES</span>
      <h1 id="login-title">Ingresá a tu cuenta</h1>
      <p className="auth-lead">
        Usá tu usuario o correo electrónico para acceder al portal profesional.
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
      <main>
        <Suspense
          fallback={
            <section className="auth-shell" aria-labelledby="login-title">
              <span className="section-kicker">ACCESO CLIENTES</span>
              <h1 id="login-title">Ingresá a tu cuenta</h1>
              <p className="auth-lead">Cargando…</p>
            </section>
          }
        >
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
