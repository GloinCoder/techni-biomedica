import Image from "next/image";
import { Activity, Scan } from "lucide-react";
import { brandLabel, specialtyLabel } from "@/lib/equipment/labels";

type EquipmentVisualProps = {
  name: string;
  brand: string;
  specialty: string | null;
  modality: string | null;
  imageUrl?: string | null;
  tall?: boolean;
};

export function EquipmentVisual({
  name,
  brand,
  specialty,
  modality,
  imageUrl,
  tall = false,
}: EquipmentVisualProps) {
  if (imageUrl) {
    return (
      <div
        className={`equipment-visual${tall ? " is-tall" : ""}`}
      >
        <Image
          src={imageUrl}
          alt={name}
          fill
          sizes="(max-width: 960px) 100vw, 50vw"
          style={{ objectFit: "cover" }}
        />
      </div>
    );
  }

  const Icon = specialty === "Digitalizacion_DR" ? Scan : Activity;

  return (
    <div className={`equipment-visual${tall ? " is-tall" : ""}`}>
      <div className="equipment-visual-fallback">
        <Icon size={34} color="#54d0ce" strokeWidth={1.75} aria-hidden="true" />
        <strong>{brandLabel(brand)}</strong>
        <span>
          {specialtyLabel(specialty)}
          {modality ? ` · ${modality}` : ""}
        </span>
      </div>
    </div>
  );
}
