import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/require-admin";
import { SurveyClient } from "@/components/commercial/SurveyClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Relevamiento de sala",
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<{ accountId?: string }>;
};

export default async function RelevamientoPage({ searchParams }: Props) {
  await requireAdminPage("/comercial/relevamiento");
  const params = await searchParams;

  return (
    <>
      <p className="comercial-kicker">Visita técnica</p>
      <h1>Relevamiento de sala</h1>
      <p className="comercial-lead">
        Herramienta mobile-first para relevar infraestructura y generar el
        informe técnico PDF para el cliente.
      </p>
      <SurveyClient initialAccountId={params.accountId || null} />
    </>
  );
}
