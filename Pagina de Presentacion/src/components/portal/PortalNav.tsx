"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS: Array<{ href: string; label: string; exact?: boolean }> = [
  { href: "/portal", label: "Resumen", exact: true },
  { href: "/portal/proyectos", label: "Mis proyectos" },
  { href: "/portal/presupuestos", label: "Mis presupuestos" },
  { href: "/portal/equipos", label: "Mi Parque Biomédico" },
  { href: "/portal/perfil", label: "Mi perfil" },
];

export function PortalNav() {
  const pathname = usePathname();

  return (
    <nav className="portal-side-nav" aria-label="Portal">
      {LINKS.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={active ? "active" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
