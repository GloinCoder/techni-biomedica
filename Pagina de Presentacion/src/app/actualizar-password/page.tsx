import type { Metadata } from "next";
import { UpdatePasswordForm } from "@/components/auth/UpdatePasswordForm";
import { Footer } from "@/components/landing/Footer";
import { SiteHeader } from "@/components/landing/SiteHeader";

export const metadata: Metadata = {
  title: "Actualizar contraseña",
  description: "Definí una nueva contraseña para tu cuenta.",
};

export default function ActualizarPasswordPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="auth-shell" aria-labelledby="update-password-title">
          <span className="section-kicker">NUEVA CLAVE</span>
          <h1 id="update-password-title">Actualizá tu contraseña</h1>
          <p className="auth-lead">
            Elegí una contraseña fuerte. Vas a necesitar al menos 10 caracteres,
            con mayúsculas, minúsculas, número y símbolo.
          </p>
          <UpdatePasswordForm />
        </section>
      </main>
      <Footer />
    </>
  );
}
