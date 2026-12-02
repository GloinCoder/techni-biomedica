/**
 * Seed idempotente del catálogo público + precios internos (service_role).
 *
 * Uso:
 *   npm run seed:catalog
 *
 * Requiere en `.env.local`:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 */

import { createClient } from "@supabase/supabase-js";

function required(name) {
  const value = process.env[name];
  if (!value || !String(value).trim()) {
    throw new Error(`Falta la variable de entorno obligatoria: ${name}`);
  }
  return String(value).trim();
}

/** @type {Array<{
 *  equipment: Record<string, unknown>,
 *  pricing: Record<string, unknown>
 * }>} */
const CATALOG = [
  {
    equipment: {
      slug: "gba-sala-rayos-x-fija-alta-frecuencia",
      name: "GBA — Sala de Rayos X Fija de Alta Frecuencia",
      brand: "GBA",
      specialty: "Radiologia",
      modality: "Fijo",
      short_description:
        "Sistema fijo de alta frecuencia para salas de radiología general. Potencia estable, baja dosis y flujo de trabajo ágil para clínicas y sanatorios.",
      highlights: [
        "Generador de alta frecuencia con control de dosis por protocolo",
        "Compatible DICOM 3.0 / Worklist para integración con PACS",
        "Respaldo de repuestos nacionales y stock técnico en Mendoza",
        "Instalación, puesta en marcha y capacitación incluidas",
        "Servicio técnico local con cobertura en todo el país",
      ],
      technical_specs: {
        Generador: "Alta frecuencia 50 kW (opcional 32 / 40 / 50 kW)",
        "Rango kV": "40–150 kV",
        "Rango mA": "10–630 mA",
        "Punto focal": "0,6 / 1,2 mm",
        Tubo: "Rotating anode, capacidad térmica hospitalaria",
        Bucky: "Mesa + pared con grilla antidispersión",
        "Colimador": "Automático con luz de campo LED",
        "Norma / DICOM": "IEC 60601 · DICOM 3.0 · Worklist",
      },
      room_requirements: {
        "Alimentación eléctrica": "Trifásica 380 V / 50 Hz · UPS recomendada",
        "Dimensiones mínimas sugeridas": "Sala ≥ 16 m² · altura libre ≥ 2,70 m",
        "Blindaje radiológico": "Según cálculo de blindaje provincial (plomo / barita)",
        "Red / PACS": "Ethernet Cat6 a switch clínico · IP fija recomendada",
        Climatización: "18–24 °C · humedad 40–60 % · extracción de calor del generador",
      },
      image_urls: [],
      is_featured: true,
      is_published: true,
    },
    pricing: {
      list_price_usd: 68500,
      cost_price_usd: 51200,
      commission_percent: 12.5,
      default_financing_notes:
        "Financiación referencial 12–24 cuotas en USD. Sujeto a evaluación comercial.",
    },
  },
  {
    equipment: {
      slug: "gba-panel-digitalizador-dr-flat-panel-43x43",
      name: "GBA — Panel Digitalizador DR Flat Panel 43×43 Inalámbrico",
      brand: "GBA",
      specialty: "Digitalizacion_DR",
      modality: "Panel DR",
      short_description:
        "Digitalizá tu sala analógica sin cambiar el generador. Flat panel 43×43 inalámbrico con imagen inmediata y flujo DICOM nativo.",
      highlights: [
        "Upgrade a DR sin reemplazar el tubo ni el generador existente",
        "Panel 43×43 cm inalámbrico con preview en segundos",
        "Baja dosis con algoritmos de procesamiento clínico",
        "Integración DICOM 3.0 / Storage / Print / Worklist",
        "Capacitación al personal técnico y soporte post-venta en Mendoza",
      ],
      technical_specs: {
        Detector: "Flat panel a-Si / CsI 43 × 43 cm",
        "Resolución de píxel": "140 µm (aprox. 3,1 lp/mm)",
        "Profundidad AD": "16 bits",
        Conectividad: "Wi-Fi 5 GHz + Ethernet de respaldo",
        Autonomía: "Batería hot-swap ≥ 4 h de uso clínico",
        Software: "Estación de adquisición con herramientas de medición",
        "Norma / DICOM": "DICOM 3.0 · Storage · Print · MPPS · Worklist",
        Compatibilidad: "Generadores de terceros vía disparo sync / AEC",
      },
      room_requirements: {
        "Alimentación eléctrica": "220 V monofásica para estación + cargador",
        "Dimensiones mínimas sugeridas": "Sin obra mayor; adapta Bucky / cassette existente",
        "Blindaje radiológico": "Sin cambios si la sala ya está habilitada",
        "Red / PACS": "Wi-Fi clínico dedicado o cable Cat6 al PACS",
        Climatización: "Ambiente clínico estándar 15–30 °C",
      },
      image_urls: [],
      is_featured: true,
      is_published: true,
    },
    pricing: {
      list_price_usd: 24800,
      cost_price_usd: 17900,
      commission_percent: 14,
      default_financing_notes:
        "Ideal para leasing corto. Contado con descuento comercial según volumen.",
    },
  },
  {
    equipment: {
      slug: "gba-equipo-rayos-x-rodante-hospitalario",
      name: "GBA — Equipo de Rayos X Rodante Hospitalario",
      brand: "GBA",
      specialty: "Radiologia",
      modality: "Rodante",
      short_description:
        "Unidad móvil compacta para camas, UTI y quirófanos. Maniobra ágil, disparo confiable y batería de respaldo para guardias intensas.",
      highlights: [
        "Chasis rodante con radio de giro reducido para pasillos angostos",
        "Alta frecuencia con control de exposición reproducible",
        "Batería / capacitor para trabajo sin depender de tomas cercanas",
        "Brazo articulado con posicionamiento ergonómico",
        "Mantenimiento preventivo y repuestos con logística nacional",
      ],
      technical_specs: {
        Generador: "Alta frecuencia 4–32 kW (según configuración)",
        "Rango kV": "40–125 kV",
        "Rango mAs": "0,1–200 mAs",
        Tubo: "Ánodo estacionario o rotativo según modelo",
        Movilidad: "Ruedas hospitalarias con freno total",
        Colimador: "Manual con indicador luminoso",
        Alimentación: "220 V · carga inteligente de batería",
        "Norma / DICOM": "IEC 60601 · opción DR tethered / wireless",
      },
      room_requirements: {
        "Alimentación eléctrica": "Tomas 220 V en pasillos / UTI para carga",
        "Dimensiones mínimas sugeridas": "Pasillos ≥ 1,20 m · ascensor apto",
        "Blindaje radiológico": "Protocolo de distancia / delantal / biombos móviles",
        "Red / PACS": "Opcional: Wi-Fi clínico si se usa panel DR",
        Climatización: "Ambiente hospitalario estándar",
      },
      image_urls: [],
      is_featured: false,
      is_published: true,
    },
    pricing: {
      list_price_usd: 31200,
      cost_price_usd: 23400,
      commission_percent: 11,
      default_financing_notes:
        "Financiación 6–18 cuotas. Prioridad stock para reposiciones de guardia.",
    },
  },
  {
    equipment: {
      slug: "tridiagnos-arco-en-c-digital-quirofano",
      name: "Tridiagnos — Arco en C Digital para Quirófano",
      brand: "Tridiagnos",
      specialty: "Quirofano",
      modality: "Arco en C",
      short_description:
        "Arco en C digital para traumatología, vascular y procedimientos mínimamente invasivos. Imagen en tiempo real con ergonomía de quirófano.",
      highlights: [
        "Imagen fluoroscópica digital de baja dosis",
        "Orbital amplio para posicionamiento quirúrgico sin interferencias",
        "Monitor quirúrgico de alta luminosidad y memoria de escenas",
        "Modos ortopedia / vascular / urología configurables",
        "Instalación en quirófano con validación dosimétrica y capacitación",
      ],
      technical_specs: {
        Generador: "Alta frecuencia pulsado para fluoro continua / pulsada",
        "Rango kV": "40–120 kV",
        Detector: "Flat panel digital (según configuración 20–30 cm)",
        Orbital: "Rotación ± 180° / angulación orbital amplia",
        Monitores: "Cart médico dual 27\" médico-grade (opcional)",
        Almacenamiento: "DICOM Storage · USB cifrado · red quirófano",
        Dosimetría: "Indicadores DAP / aire kerma en consola",
        "Norma / DICOM": "IEC 60601 · DICOM 3.0",
      },
      room_requirements: {
        "Alimentación eléctrica": "Trifásica o monofásica reforzada según modelo",
        "Dimensiones mínimas sugeridas": "Quirófano ≥ 35 m² · circulación libre del arco",
        "Blindaje radiológico": "Biombos / vestimenta plomada · cálculo de carga de trabajo",
        "Red / PACS": "Punto de red en quirófano · VLAN clínica",
        Climatización: "Quirófano normado · disipación térmica del generador",
      },
      image_urls: [],
      is_featured: true,
      is_published: true,
    },
    pricing: {
      list_price_usd: 118000,
      cost_price_usd: 91000,
      commission_percent: 10,
      default_financing_notes:
        "Proyectos quirúrgicos: financiación a medida + visita técnica previa obligatoria.",
    },
  },
  {
    equipment: {
      slug: "tridiagnos-mamografo-digital-alta-resolucion",
      name: "Tridiagnos — Mamógrafo Digital de Alta Resolución",
      brand: "Tridiagnos",
      specialty: "Mamografia",
      modality: "Digital",
      short_description:
        "Mamografía digital de alta resolución orientada a screening y diagnóstico. Compresión ergonómica, baja dosis y flujo DICOM para centros de mama.",
      highlights: [
        "Detector de alta resolución optimizado para tejido mamario",
        "Protocolos de baja dosis con AEC inteligente",
        "Estación de adquisición con herramientas BI-RADS / mediciones",
        "Ergonomía de compresión y posicionamiento para mayor adherencia",
        "Puesta en marcha con control de calidad y capacitación al equipo",
      ],
      technical_specs: {
        Generador: "Alta frecuencia dedicado a mamografía",
        "Rango kV": "20–40 kV (Mo / Rh según configuración)",
        Detector: "Flat panel digital alta resolución",
        Pixel: "≤ 85 µm (según detector)",
        Compresión: "Automática con liberaciones de seguridad",
        Estación: "Adquisición + review diagnóstico",
        "Control de calidad": "Fantomas y protocolo de QC incluidos en puesta en marcha",
        "Norma / DICOM": "DICOM MG · Storage · Structured Report",
      },
      room_requirements: {
        "Alimentación eléctrica": "220/380 V según configuración · UPS recomendada",
        "Dimensiones mínimas sugeridas": "Sala ≥ 12 m² · privacidad y circulación",
        "Blindaje radiológico": "Cálculo específico de mamografía (carga de trabajo)",
        "Red / PACS": "Integración con PACS / workstation de mama",
        Climatización: "Confort del paciente 20–24 °C",
      },
      image_urls: [],
      is_featured: false,
      is_published: true,
    },
    pricing: {
      list_price_usd: 96000,
      cost_price_usd: 74200,
      commission_percent: 9.5,
      default_financing_notes:
        "Financiación 12–36 cuotas. Incluye paquete de QC inicial.",
    },
  },
  {
    equipment: {
      slug: "odontologia-rayos-x-intraoral-sensor-rvg",
      name: "Línea Odontología — Rayos X Intraoral + Sensor Digital RVG",
      brand: "Otro",
      specialty: "Odontologia",
      modality: "Intraoral",
      short_description:
        "Kit odontológico completo: generador intraoral de pared o brazo + sensor digital RVG. Imagen inmediata, baja dosis y flujo de trabajo ágil en el sillón.",
      highlights: [
        "Generador intraoral de alta frecuencia con control de exposición",
        "Sensor RVG ergonómico con cable reforzado / wireless según versión",
        "Software odontológico con plantillas y mediciones",
        "Ideal para consultorios que migran de película a digital",
        "Instalación rápida, capacitación y servicio técnico en Mendoza",
      ],
      technical_specs: {
        Generador: "Intraoral alta frecuencia 60–70 kV",
        Tubo: "Foco fino odontológico",
        Sensor: "CMOS / RVG tamaño 1 y 2",
        Resolución: "≥ 20 lp/mm (según sensor)",
        Software: "Adquisición, archivado y exportación DICOM / JPEG",
        Montaje: "Brazo de pared o unidad móvil de consultorio",
        Alimentación: "220 V monofásica",
        "Norma / DICOM": "IEC odontológica · DICOM DX opcional",
      },
      room_requirements: {
        "Alimentación eléctrica": "Toma 220 V dedicada cerca del sillón",
        "Dimensiones mínimas sugeridas": "Consultorio estándar · anclaje de pared verificado",
        "Blindaje radiológico": "Delantal / collarín · distancia operador según normativa",
        "Red / PACS": "PC clínico en red local del consultorio",
        Climatización: "Ambiente de consultorio estándar",
      },
      image_urls: [],
      is_featured: true,
      is_published: true,
    },
    pricing: {
      list_price_usd: 6200,
      cost_price_usd: 4450,
      commission_percent: 15,
      default_financing_notes:
        "Kit consultorio: contado o 3–6 cuotas. Bundle sensor + software.",
    },
  },
];

async function main() {
  const url = required("NEXT_PUBLIC_SUPABASE_URL");
  const serviceRoleKey = required("SUPABASE_SERVICE_ROLE_KEY");

  const admin = createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  let upserted = 0;

  for (const entry of CATALOG) {
    const { data: equipment, error: equipmentError } = await admin
      .from("equipment")
      .upsert(entry.equipment, { onConflict: "slug" })
      .select("id, slug")
      .single();

    if (equipmentError || !equipment) {
      throw new Error(
        `Falló upsert de equipment (${entry.equipment.slug}): ${equipmentError?.message}`,
      );
    }

    const { error: pricingError } = await admin.from("equipment_pricing").upsert(
      {
        equipment_id: equipment.id,
        ...entry.pricing,
      },
      { onConflict: "equipment_id" },
    );

    if (pricingError) {
      throw new Error(
        `Falló upsert de equipment_pricing (${equipment.slug}): ${pricingError.message}`,
      );
    }

    upserted += 1;
    console.log(`OK  ${equipment.slug}`);
  }

  console.log(`Catálogo listo: ${upserted} equipos + precios internos.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
