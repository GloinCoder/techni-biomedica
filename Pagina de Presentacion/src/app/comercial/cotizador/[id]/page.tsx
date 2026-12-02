import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/require-admin";
import { QuoteBuilderClient } from "@/components/commercial/QuoteBuilderClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Editar cotización",
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ id: string }> };

export default async function EditarCotizacionPage({ params }: Props) {
  const { id } = await params;
  await requireAdminPage(`/comercial/cotizador/${id}`);

  return (
    <>
      <p className="comercial-kicker">Constructor</p>
      <h1>Editar cotización</h1>
      <QuoteBuilderClient quoteId={id} />
    </>
  );
}
