import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { EquipmentCard } from "@/components/catalog/EquipmentCard";
import "@/components/catalog/catalog.css";
import { Footer } from "@/components/landing/Footer";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { CONTACT } from "@/lib/constants";
import { isKnownBrand, isKnownSpecialty } from "@/lib/equipment/labels";
import { listPublicEquipment } from "@/lib/equipment/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Equipamiento",
  description:
    "Catálogo completo TriDiagnos: tomografía, resonancia, angiografía, ecografía, densitometría, mamografía, odontología, monitores, estética y accesorios. Respaldo técnico desde Mendoza.",
};

type PageProps = {
  searchParams: Promise<{ brand?: string; specialty?: string; q?: string }>;
};

async function CatalogContent({ searchParams }: PageProps) {
  const params = await searchParams;
  const brand =
    params.brand && isKnownBrand(params.brand) ? params.brand : "";
  const specialty =
    params.specialty && isKnownSpecialty(params.specialty)
      ? params.specialty
      : "";
  const q = params.q?.trim() ?? "";

  const items = await listPublicEquipment({
    brand: brand || undefined,
    specialty: specialty || undefined,
    q: q || undefined,
  });

  return (
    <>
      <CatalogFilters brand={brand} specialty={specialty} q={q} />
      <div className="catalog-meta">
        <span>
          {items.length}{" "}
          {items.length === 1 ? "equipo publicado" : "equipos publicados"}
        </span>
        {(brand || specialty || q) && (
          <Link href="/equipamiento">Limpiar filtros</Link>
        )}
      </div>

      {items.length ? (
        <div className="catalog-grid">
          {items.map((item) => (
            <EquipmentCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="catalog-empty">
          <p>
            No encontramos equipos con esos filtros. Probá otra marca,
            especialidad o consultanos por WhatsApp.
          </p>
        </div>
      )}

      <aside className="catalog-banner">
        <div>
          <h2>
            ¿Necesitás TC, densitometría, ultrasonido o CBCT odontológico?
          </h2>
          <p>
            Líneas Neusoft, OsteoSys, CHISON y Owandy con representación
            TriDiagnos: instalación, capacitación y servicio técnico desde
            Mendoza con cobertura nacional.
          </p>
        </div>
        <div className="catalog-banner-actions">
          <Link className="btn-cyan" href="/equipamiento?brand=Tridiagnos">
            Ver línea TriDiagnos
          </Link>
          <a
            className="btn-primary"
            href={CONTACT.whatsappUrl}
            target="_blank"
            rel="noreferrer"
          >
            Consultar por WhatsApp
          </a>
        </div>
      </aside>
    </>
  );
}

export default function EquipamientoPage({ searchParams }: PageProps) {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="catalog-hero">
          <div className="catalog-hero-inner">
            <h1>Catálogo de equipamiento médico</h1>
            <p>
              Cartera completa TriDiagnos: TC, resonancia, angiografía,
              ecografía, densitometría, mama, RX, odontología, monitores,
              estética y accesorios. Instalación y servicio desde Mendoza.
            </p>
            <div className="catalog-hero-brands">
              <span className="catalog-chip">GBA</span>
              <span className="catalog-chip">Tridiagnos</span>
              <span className="catalog-chip">Servicio técnico local</span>
              <span className="catalog-chip">Cobertura nacional</span>
            </div>
          </div>
        </section>

        <section className="catalog-section">
          <div className="catalog-wrap">
            <Suspense
              fallback={
                <div className="catalog-empty">
                  <p>Cargando catálogo…</p>
                </div>
              }
            >
              <CatalogContent searchParams={searchParams} />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
