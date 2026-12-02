import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/require-admin";
import { QuoteBuilderClient } from "@/components/commercial/QuoteBuilderClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Nueva cotización",
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<{ accountId?: string; opportunityId?: string }>;
};

export default async function NuevaCotizacionPage({ searchParams }: Props) {
  await requireAdminPage("/comercial/cotizador/nuevo");
  const params = await searchParams;

  return (
    <>
      <p className="comercial-kicker">Constructor</p>
      <h1>Nueva cotización</h1>
      <QuoteBuilderClient
        initialAccountId={params.accountId || null}
        initialOpportunityId={params.opportunityId || null}
      />
    </>
  );
}
