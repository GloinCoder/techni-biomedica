import type { Metadata } from "next";
import { RoiSimulator } from "@/components/commercial/RoiSimulator";
import { requireAdminPage } from "@/lib/auth/require-admin";
import { listCatalogAdmin } from "@/lib/commercial/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Simulador ROI",
  robots: { index: false, follow: false },
};

export default async function RoiPage() {
  const { supabase } = await requireAdminPage("/comercial/roi");
  const catalog = await listCatalogAdmin(supabase);
  const equipment = catalog.map((row) => ({
    id: row.id,
    name: row.name,
    list_price_usd: row.list_price_usd,
    commission_percent: row.commission_percent,
  }));

  return (
    <>
      <p className="comercial-kicker">Herramienta de cierre</p>
      <h1>Simulador ROI / Repago</h1>
      <p className="comercial-lead">
        Proyectá cuota, punto de equilibrio y retorno para la clínica. Usá Modo
        Presentación para mostrar solo la visión del cliente.
      </p>
      <RoiSimulator equipment={equipment} />
    </>
  );
}
