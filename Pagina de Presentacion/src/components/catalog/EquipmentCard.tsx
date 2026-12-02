import Link from "next/link";
import { EquipmentVisual } from "@/components/catalog/EquipmentVisual";
import { brandLabel, specialtyLabel } from "@/lib/equipment/labels";
import { featuredSpecs } from "@/lib/equipment/specs";
import type { PublicEquipmentListItem } from "@/lib/equipment/types";
import { equipmentWhatsAppUrl } from "@/lib/equipment/whatsapp";

type EquipmentCardProps = {
  item: PublicEquipmentListItem;
};

export function EquipmentCard({ item }: EquipmentCardProps) {
  const specs = featuredSpecs(item.technical_specs, 3);

  return (
    <article className="equipment-card">
      <div className="equipment-card-media">
        <EquipmentVisual
          name={item.name}
          brand={item.brand}
          specialty={item.specialty}
          modality={item.modality}
          imageUrl={item.image_urls[0]}
        />
      </div>
      <div className="equipment-card-body">
        <div className="equipment-meta">
          <span className="mono">{brandLabel(item.brand)}</span>
          <span>{specialtyLabel(item.specialty)}</span>
        </div>
        <h2>{item.name}</h2>
        <p>{item.short_description}</p>
        {specs.length ? (
          <dl className="spec-table">
            {specs.map((spec) => (
              <div key={spec.label}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      <div className="equipment-card-actions">
        <Link className="btn-primary" href={`/equipamiento/${item.slug}`}>
          Ver ficha técnica
        </Link>
        <a
          className="btn-secondary"
          href={equipmentWhatsAppUrl(item.name, brandLabel(item.brand))}
          target="_blank"
          rel="noreferrer"
        >
          Consultar
        </a>
      </div>
    </article>
  );
}
