import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/require-admin";
import { CrmClient } from "@/components/commercial/CrmClient";

export const instant = false;

export const metadata: Metadata = {
  title: "CRM Kanban",
  robots: { index: false, follow: false },
};

export default async function CrmPage() {
  await requireAdminPage("/comercial/crm");

  return (
    <>
      <p className="comercial-kicker">Pipeline comercial</p>
      <h1>CRM Kanban</h1>
      <p className="comercial-lead">
        Tablero de oportunidades y directorio de clínicas. Arrastrá tarjetas en
        desktop o usá el selector de etapa en celular.
      </p>
      <CrmClient />
    </>
  );
}
