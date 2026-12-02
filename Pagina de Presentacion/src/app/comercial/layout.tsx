import { connection } from "next/server";
import "@/components/commercial/commercial.css";
import { ComercialShell } from "@/components/commercial/ComercialShell";
import { requireAdminPage } from "@/lib/auth/require-admin";
import { listPendingRequestCount } from "@/lib/commercial/queries";

export const instant = false;

export default async function ComercialLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();
  const { profile, supabase } = await requireAdminPage("/comercial");
  const pendingRequests = await listPendingRequestCount(supabase);

  return (
    <ComercialShell
      adminName={profile.fullName || profile.username || "Admin"}
      pendingRequests={pendingRequests}
    >
      {children}
    </ComercialShell>
  );
}
