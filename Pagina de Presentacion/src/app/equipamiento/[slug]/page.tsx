import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  FileDown,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { EquipmentVisual } from "@/components/catalog/EquipmentVisual";
import { PreinstallBlock } from "@/components/catalog/PreinstallBlock";
import "@/components/catalog/catalog.css";
import { Footer } from "@/components/landing/Footer";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { getCurrentUser } from "@/lib/auth/profile";
import { brandLabel, specialtyLabel } from "@/lib/equipment/labels";
import { getPublicEquipmentBySlug } from "@/lib/equipment/queries";
import {
  equipmentWhatsAppUrl,
  quoteLoginPath,
  quoteSignupPath,
} from "@/lib/equipment/whatsapp";

export const instant = false;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const equipment = await getPublicEquipmentBySlug(slug);
  if (!equipment) {
    return { title: "Equipo no encontrado" };
  }

  return {
    title: equipment.name,
    description:
      equipment.short_description ||
      `Ficha técnica de ${equipment.name} — Techni Biomédica.`,
  };
}

export default async function EquipmentDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const equipment = await getPublicEquipmentBySlug(slug);
  if (!equipment) {
    notFound();
  }

  const user = await getCurrentUser();
  const isAuthenticated = Boolean(user);
  const brand = brandLabel(equipment.brand);
  const quoteHref = isAuthenticated
    ? `/portal/proyectos?add=${encodeURIComponent(equipment.slug)}`
    : quoteSignupPath(equipment.slug);

  return (
    <>
      <SiteHeader />
      <main className="detail-page">
        <div className="detail-wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Inicio</Link>
            <span>/</span>
            <Link href="/equipamiento">Equipamiento</Link>
            <span>/</span>
            <span>{equipment.name}</span>
          </nav>

          <div className="detail-grid">
            <div>
              <div className="detail-gallery">
                <EquipmentVisual
                  name={equipment.name}
                  brand={equipment.brand}
                  specialty={equipment.specialty}
                  modality={equipment.modality}
                  imageUrl={equipment.image_urls[0]}
                  tall
                />
              </div>
              <div className="support-card" style={{ marginTop: 16 }}>
                <h2>
                  <ShieldCheck
                    size={18}
                    color="#54d0ce"
                    aria-hidden="true"
                    style={{ display: "inline", marginRight: 8 }}
                  />
                  Garantía y respaldo Techni Biomédica
                </h2>
                <p>
                  Instalación, puesta en marcha, capacitación al personal y
                  servicio técnico local desde Mendoza, con cobertura en todo el
                  país. Repuestos y seguimiento post-venta con referentes
                  comerciales y técnicos dedicados.
                </p>
              </div>
            </div>

            <div className="detail-panel">
              <div className="equipment-badges">
                <span className="badge badge-brand">{brand}</span>
                <span className="badge badge-specialty">
                  {specialtyLabel(equipment.specialty)}
                </span>
                {equipment.modality ? (
                  <span className="badge badge-modality">
                    {equipment.modality}
                  </span>
                ) : null}
              </div>
              <h1>{equipment.name}</h1>
              <p className="detail-lead">{equipment.short_description}</p>

              <ul className="highlight-list">
                {equipment.highlights.slice(0, 5).map((item, index) => (
                  <li key={item}>
                    <CheckCircle2
                      size={16}
                      color={index % 2 === 0 ? "#54d0ce" : "#d11e32"}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="detail-actions">
                <a
                  className="btn-primary"
                  href={equipmentWhatsAppUrl(equipment.name, brand)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  Consultar por WhatsApp
                </a>
                <Link className="btn-navy" href={quoteHref}>
                  Agregar a solicitud de cotización
                </Link>
                {!isAuthenticated ? (
                  <p className="detail-lead">
                    Crear cuenta profesional toma unos 20 segundos.{" "}
                    <Link href={quoteLoginPath(equipment.slug)}>
                      Ya tengo cuenta
                    </Link>
                    .
                  </p>
                ) : null}
                <a
                  className="btn-secondary"
                  href={`/api/equipment/${equipment.slug}/datasheet`}
                >
                  <FileDown size={16} aria-hidden="true" />
                  Descargar Ficha Técnica (PDF)
                </a>
              </div>
            </div>
          </div>

          <div className="detail-lower">
            <div className="detail-block">
              <h2>Especificaciones técnicas</h2>
              <table className="specs-table">
                <tbody>
                  {Object.entries(equipment.technical_specs).map(
                    ([label, value]) => (
                      <tr key={label}>
                        <th scope="row">{label}</th>
                        <td>{value}</td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>

            <PreinstallBlock
              slug={equipment.slug}
              isAuthenticated={isAuthenticated}
              roomRequirements={equipment.room_requirements}
            />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
