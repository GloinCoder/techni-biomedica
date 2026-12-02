"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { UserProfile } from "@/lib/auth/types";

const navItems = [
  { href: "/#servicios", label: "Servicios", match: null },
  { href: "/equipamiento", label: "Equipamiento", match: "/equipamiento" },
  { href: "/#cobertura", label: "Cobertura", match: null },
] as const;

type HeaderProps = {
  user?: UserProfile | null;
};

export function Header({ user = null }: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const closeMenu = () => setOpen(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      closeMenu();
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  function renderAuthLinks(): ReactNode {
    if (!user) {
      return (
        <Link className="nav-cta" href="/login" onClick={closeMenu}>
          Ingresar
        </Link>
      );
    }

    if (user.role === "admin") {
      return (
        <>
          <Link className="nav-cta" href="/comercial" onClick={closeMenu}>
            Panel Comercial
          </Link>
          <Link href="/portal" onClick={closeMenu}>
            Mi Portal
          </Link>
          <button
            type="button"
            className="nav-text-btn"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? "Saliendo…" : "Salir"}
          </button>
        </>
      );
    }

    return (
      <>
        <Link className="nav-cta" href="/portal" onClick={closeMenu}>
          Mi Portal
        </Link>
        <button
          type="button"
          className="nav-text-btn"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? "Saliendo…" : "Salir"}
        </button>
      </>
    );
  }

  return (
    <header className="site-header" id="inicio">
      <div className="site-header-inner">
        <Link
          className="brand"
          href="/#inicio"
          aria-label="Techni Biomédica, inicio"
          onClick={closeMenu}
        >
          <Image
            src="/assets/logo-techni-biomedica.png"
            alt="Techni Biomédica"
            width={388}
            height={96}
            priority
          />
        </Link>

        <nav className="main-nav" aria-label="Navegación principal">
          {navItems.map((item) => {
            const active =
              item.match != null && pathname.startsWith(item.match);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "is-active" : undefined}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
          <Link href="/#contacto">Contacto</Link>
          {renderAuthLinks()}
        </nav>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open ? (
        <nav className="mobile-nav" id="mobile-nav" aria-label="Menú móvil">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} onClick={closeMenu}>
              {item.label}
            </Link>
          ))}
          <Link href="/#contacto" onClick={closeMenu}>
            Contacto
          </Link>
          {renderAuthLinks()}
        </nav>
      ) : null}
    </header>
  );
}
