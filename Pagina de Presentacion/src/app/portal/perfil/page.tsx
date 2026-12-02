import type { Metadata } from "next";
import { ProfileForm } from "@/components/portal/ProfileForm";
import { getCurrentProfile } from "@/lib/auth/profile";

export const instant = false;

export const metadata: Metadata = {
  title: "Mi perfil",
  description: "Actualizá los datos de tu cuenta profesional.",
};

export default async function PerfilPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  return (
    <>
      <span className="section-kicker">PERFIL</span>
      <h1>Mi perfil</h1>
      <p className="portal-lead">
        Podés actualizar nombre, organización, segmento y teléfono. El correo y
        el rol no se modifican desde este formulario.
      </p>
      <section className="portal-panel">
        <ProfileForm
          fullName={profile.fullName}
          organization={profile.organization || ""}
          segment={profile.segment || ""}
          phone={profile.phone || ""}
          email={profile.email}
        />
      </section>
    </>
  );
}
