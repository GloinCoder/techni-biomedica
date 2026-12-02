import type { Metadata } from "next";
import { Suspense } from "react";
import { SolicitudesClient } from "@/components/commercial/SolicitudesClient";
import { requireAdminPage } from "@/lib/auth/require-admin";
import { listQuoteRequestsAdmin } from "@/lib/commercial/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Solicitudes comerciales",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ status?: string }>;
};

async function Content({ searchParams }: PageProps) {
  const params = await searchParams;
  const status = params.status || "todas";
  const { supabase } = await requireAdminPage("/comercial/solicitudes");
  const rows = await listQuoteRequestsAdmin(supabase, status);

  return (
    <>
      <p className="comercial-kicker">Bandeja comercial</p>
      <h1>Solicitudes de cotización</h1>
      <p className="comercial-lead">
        Pedidos recibidos desde el portal de clientes. Cambiá el estado,
        contactá por WhatsApp o convertí a cuenta + oportunidad CRM.
      </p>
      <SolicitudesClient rows={rows} status={status} />
    </>
  );
}

export default function SolicitudesPage({ searchParams }: PageProps) {
  return (
    <Suspense fallback={<div className="empty-com">Cargando solicitudes…</div>}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}
