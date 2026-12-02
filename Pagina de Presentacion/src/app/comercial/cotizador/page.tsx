import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/require-admin";
import { QuoteListClient } from "@/components/commercial/QuoteListClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Cotizador",
  robots: { index: false, follow: false },
};

export default async function CotizadorPage() {
  await requireAdminPage("/comercial/cotizador");

  return (
    <>
      <p className="comercial-kicker">Propuestas comerciales</p>
      <h1>Cotizador</h1>
      <p className="comercial-lead">
        Listado de presupuestos con link privado, lectura en tiempo real y PDF
        corporativo.
      </p>
      <QuoteListClient />
    </>
  );
}
