"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  PresentationModeProvider,
  usePresentationMode,
} from "@/components/commercial/PresentationMode";

const LINKS: Array<{
  href: string;
  label: string;
  exact?: boolean;
  badgeKey?: "pending";
}> = [
  { href: "/comercial", label: "Resumen", exact: true },
  { href: "/comercial/solicitudes", label: "Solicitudes", badgeKey: "pending" },
  { href: "/comercial/catalogo", label: "Catálogo y Precios" },
  { href: "/comercial/roi", label: "Simulador ROI" },
  { href: "/comercial/cotizador", label: "Cotizador" },
  { href: "/comercial/crm", label: "CRM Kanban" },
  { href: "/comercial/relevamiento", label: "Relevamiento" },
];

type ComercialShellProps = {
  children: ReactNode;
  adminName: string;
  pendingRequests: number;
};

function ShellInner({
  children,
  adminName,
  pendingRequests,
}: ComercialShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { presentationMode, exitPresentation } = usePresentationMode();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!presentationMode) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") exitPresentation();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [presentationMode, exitPresentation]);

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div
      className={`comercial-app${presentationMode ? " presentation-mode" : ""}`}
    >
      <div className="comercial-shell">
        <aside className={`comercial-sidebar${open ? " open" : ""}`}>
          <div className="comercial-brand">
            <strong>Sales OS · Techni</strong>
            <span>Admin {adminName}</span>
          </div>
          <nav className="comercial-nav" aria-label="Comercial">
            {LINKS.map((link) => {
              const active = link.exact
                ? pathname === link.href
                : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={active ? "active" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span>{link.label}</span>
                  {link.badgeKey === "pending" && pendingRequests > 0 ? (
                    <span className="nav-badge">{pendingRequests}</span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
          <div className="comercial-side-foot">
            <Link href="/equipamiento">Ver sitio público</Link>
            <button type="button" onClick={logout} disabled={loggingOut}>
              {loggingOut ? "Saliendo…" : "Cerrar sesión"}
            </button>
          </div>
        </aside>

        <div className="comercial-main">
          <div className="comercial-topbar private-only">
            <button type="button" onClick={() => setOpen((value) => !value)}>
              {open ? "Cerrar menú" : "Menú comercial"}
            </button>
          </div>

          <div className="presentation-header">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Image
                src="/assets/logo-techni-biomedica.png"
                alt="Techni Biomédica"
                width={160}
                height={40}
              />
              <strong>Simulación financiera para la clínica</strong>
            </div>
            <button
              type="button"
              className="btn-com-ghost"
              onClick={exitPresentation}
            >
              Salir de Modo Presentación (Esc)
            </button>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}

export function ComercialShell(props: ComercialShellProps) {
  return (
    <PresentationModeProvider>
      <ShellInner {...props} />
    </PresentationModeProvider>
  );
}
