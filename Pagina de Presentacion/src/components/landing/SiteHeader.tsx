import { Suspense } from "react";
import { getCurrentProfile } from "@/lib/auth/profile";
import { Header } from "@/components/landing/Header";

async function SiteHeaderInner() {
  const user = await getCurrentProfile();
  return <Header user={user} />;
}

export function SiteHeader() {
  return (
    <Suspense fallback={<Header user={null} />}>
      <SiteHeaderInner />
    </Suspense>
  );
}
