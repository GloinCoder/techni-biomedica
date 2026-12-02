export type EquipmentBrand = "GBA" | "Tridiagnos" | "Otro";

export type EquipmentSpecialty =
  | "Radiologia"
  | "Digitalizacion_DR"
  | "Quirofano"
  | "Mamografia"
  | "Tomografia"
  | "Resonancia"
  | "Angiografia"
  | "Ecografia"
  | "Densimetria"
  | "Odontologia"
  | "Monitores"
  | "Estetica"
  | "Accesorios"
  | "Veterinaria";

/** Campos públicos del catálogo. Nunca incluir pricing. */
export type PublicEquipment = {
  id: string;
  slug: string;
  name: string;
  brand: EquipmentBrand;
  specialty: string | null;
  modality: string | null;
  short_description: string | null;
  highlights: string[];
  technical_specs: Record<string, string>;
  room_requirements: Record<string, string>;
  preinstall_doc_url: string | null;
  brochure_url: string | null;
  image_urls: string[];
  is_featured: boolean;
};

export type PublicEquipmentListItem = Pick<
  PublicEquipment,
  | "id"
  | "slug"
  | "name"
  | "brand"
  | "specialty"
  | "modality"
  | "short_description"
  | "highlights"
  | "technical_specs"
  | "image_urls"
  | "is_featured"
>;

export type EquipmentFilters = {
  brand?: string;
  specialty?: string;
  q?: string;
};
