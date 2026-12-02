import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EquipmentForm } from "@/components/commercial/EquipmentForm";
import { requireAdminPage } from "@/lib/auth/require-admin";
import { listCatalogAdmin } from "@/lib/commercial/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Editar equipo",
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditEquipoPage({ params }: PageProps) {
  const { id } = await params;
  const { supabase } = await requireAdminPage(`/comercial/catalogo/${id}`);
  const rows = await listCatalogAdmin(supabase);
  const equipment = rows.find((row) => row.id === id);
  if (!equipment) notFound();

  return (
    <>
      <p className="comercial-kicker">Edición de catálogo</p>
      <h1>{equipment.name}</h1>
      <p className="comercial-lead">
        Actualizá ficha pública, media y precios internos. Los precios nunca
        salen al sitio público.
      </p>
      <EquipmentForm initial={equipment} />
    </>
  );
}
