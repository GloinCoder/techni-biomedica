import { connection } from "next/server";
import { redirect } from "next/navigation";
import { PortalNav } from "@/components/portal/PortalNav";
import "@/components/portal/portal.css";
import { Footer } from "@/components/landing/Footer";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { getCurrentProfile } from "@/lib/auth/profile";
import { isSupabaseConfigured } from "@/lib/env";

// Auth gate bloqueante: no prerender estático.
export const instant = false;

export default async function PortalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();

  if (!isSupabaseConfigured()) {
    redirect("/login?next=/portal");
  }

  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login?next=/portal");
  }

  return (
    <>
      <SiteHeader />
      <div className="portal-frame">
        <aside className="portal-side">
          <div className="portal-side-brand">
            <strong>Portal clientes</strong>
            <span>
              {profile.fullName}
              {profile.organization ? ` · ${profile.organization}` : ""}
            </span>
          </div>
          <PortalNav />
        </aside>
        <div className="portal-main">{children}</div>
      </div>
      <Footer />
    </>
  );
}
