import type { Metadata } from "next";
import { EquipmentForm } from "@/components/commercial/EquipmentForm";
import { requireAdminPage } from "@/lib/auth/require-admin";

export const instant = false;

export const metadata: Metadata = {
  title: "Nuevo equipo",
  robots: { index: false, follow: false },
};

export default async function NuevoEquipoPage() {
  await requireAdminPage("/comercial/catalogo/nuevo");

  return (
    <>
      <p className="comercial-kicker">Alta de catálogo</p>
      <h1>Nuevo equipo</h1>
      <p className="comercial-lead">
        Completá datos públicos, archivos y precios internos. El slug se
        autogenera desde el nombre.
      </p>
      <EquipmentForm />
    </>
  );
}
