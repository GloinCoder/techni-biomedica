import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { Footer } from "@/components/landing/Footer";
import { SiteHeader } from "@/components/landing/SiteHeader";

export const metadata: Metadata = {
  title: "Recuperar contraseña",
  description: "Restablecé el acceso a tu cuenta de Techni Biomédica.",
};

export default function RecuperarPasswordPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="auth-shell" aria-labelledby="recover-title">
          <span className="section-kicker">RECUPERACIÓN</span>
          <h1 id="recover-title">¿Olvidaste tu contraseña?</h1>
          <p className="auth-lead">
            Ingresá tu correo y te enviamos un enlace seguro para crear una
            nueva clave.
          </p>
          <ForgotPasswordForm />
        </section>
      </main>
      <Footer />
    </>
  );
}
