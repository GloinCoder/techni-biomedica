/**
 * Reemplaza el catálogo con TODOS los productos del brochure TriDiagnos + PDFs dedicados.
 *
 * Uso: npm run seed:catalog:pdfs
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

function required(name) {
  const value = process.env[name];
  if (!value || !String(value).trim()) {
    throw new Error(`Falta ${name}`);
  }
  return String(value).trim();
}

const ATTACHMENTS =
  "c:/Users/Gloin/.cursor/projects/d-Techni-Biomedical-Pagina-de-Presentacion/attachments/b829d43d-c187-4836-b3f0-c9d957b5ec57";
const CROPPED = "scripts/_pdf_extract/cropped";

function item({
  slug,
  name,
  specialty,
  modality,
  short_description,
  highlights,
  technical_specs,
  room_requirements,
  images,
  brochure,
  featured = false,
  pricing,
}) {
  return {
    equipment: {
      slug,
      name,
      brand: "Tridiagnos",
      specialty,
      modality,
      short_description,
      highlights,
      technical_specs,
      room_requirements:
        room_requirements || {
          "Alimentación eléctrica": "Según layout del fabricante",
          "Red / PACS": "Ethernet clínica / DICOM según modelo",
          Climatización: "Ambiente clínico estándar",
        },
      is_featured: featured,
      is_published: true,
    },
    pricing: pricing || {
      list_price_usd: 25000,
      cost_price_usd: 18000,
      commission_percent: 10,
      default_financing_notes: "Cotización a medida según configuración.",
    },
    images,
    brochure,
  };
}

const TRI_BROCHURE = "brochure_tridiagnos_compressed__3___4___3___3___1_.pdf";

const CATALOG = [
  item({
    slug: "neusoft-neuviz-classic-16",
    name: "Neusoft NeuViz Classic 16 — Tomógrafo",
    specialty: "Tomografia",
    modality: "TC 16",
    short_description:
      "Tomógrafo Neusoft de 16 cortes para centros que necesitan calidad diagnóstica confiable con inversión controlada.",
    highlights: [
      "Plataforma NeuViz Classic 16 cortes",
      "Flujo DICOM hospitalario",
      "Instalación y capacitación TriDiagnos",
      "Respaldo técnico nacional",
    ],
    technical_specs: {
      Plataforma: "NeuViz Classic 16 · Neusoft",
      Tipo: "Tomógrafo computado",
      Cortes: "16",
      Representación: "TriDiagnos / Neusoft",
    },
    images: ["neuviz-classic-16.png"],
    brochure: TRI_BROCHURE,
    featured: true,
    pricing: { list_price_usd: 195000, cost_price_usd: 156000, commission_percent: 8, default_financing_notes: "Proyecto llave en mano." },
  }),
  item({
    slug: "neusoft-neuviz-ace-32",
    name: "Neusoft NeuViz ACE 32 — Tomógrafo",
    specialty: "Tomografia",
    modality: "TC 32",
    short_description:
      "TC Neusoft ACE 32 cortes con diseño compacto de gantry y flujo de trabajo ágil para clínicas y sanatorios.",
    highlights: [
      "NeuViz ACE 32 cortes",
      "Diseño de gantry moderno con display integrado",
      "Integración PACS/DICOM",
      "Representación oficial Neusoft vía TriDiagnos",
    ],
    technical_specs: {
      Plataforma: "NeuViz ACE 32 · Neusoft",
      Tipo: "Tomógrafo computado",
      Cortes: "32",
    },
    images: ["neuviz-ace-32.png"],
    brochure: TRI_BROCHURE,
    featured: true,
    pricing: { list_price_usd: 245000, cost_price_usd: 196000, commission_percent: 8, default_financing_notes: "Proyecto llave en mano." },
  }),
  item({
    slug: "neusoft-neuviz-ace-sp",
    name: "Neusoft NeuViz ACE SP — Tomógrafo Micro120",
    specialty: "Tomografia",
    modality: "TC 32/120",
    short_description:
      "Tomógrafo de alto valor clínico con reconstrucción Micro120 (hasta 120 cortes), CARE60 y calidad de plataformas de alta gama.",
    highlights: [
      "Hasta 120 cortes reconstruidos (Micro120)",
      "Gestión de dosis CARE60 + ClearView",
      "Gantry 650 mm · FOV 445 mm · rotación desde 0,71 s",
      "DICOM 3.0 Storage / Worklist / Print / MPPS",
    ],
    technical_specs: {
      Plataforma: "NeuViz ACE SP · Neusoft",
      "Cortes adquiridos": "32/rotación",
      "Cortes reconstruidos": "Hasta 120 (Micro120)",
      Apertura: "650 mm",
      FOV: "445 / 250 mm",
      "Tubo · potencia": "Hasta 32 kW · 60–140 kV",
      "Norma / DICOM": "DICOM 3.0 completo",
    },
    images: ["neuviz-ace-sp-hero.jpg", "neuviz-ace-32.png"],
    brochure: "NeuViz-ACE-SP-ES__2_.pdf",
    featured: true,
    pricing: { list_price_usd: 285000, cost_price_usd: 228000, commission_percent: 8, default_financing_notes: "Incluye obra/blindaje a cotizar." },
  }),
  item({
    slug: "neusoft-neuviz-64-in",
    name: "Neusoft NeuViz 64 IN — Tomógrafo",
    specialty: "Tomografia",
    modality: "TC 64",
    short_description:
      "Tomógrafo de 64 cortes para mayor resolución espacial y productividad clínica en centros de mediana/alta complejidad.",
    highlights: ["64 cortes", "Plataforma NeuViz", "Flujo hospitalario DICOM", "Soporte TriDiagnos"],
    technical_specs: { Plataforma: "NeuViz 64 IN · Neusoft", Cortes: "64", Tipo: "Tomógrafo computado" },
    images: ["neuviz-64-in.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 320000, cost_price_usd: 256000, commission_percent: 7.5, default_financing_notes: "Proyecto llave en mano." },
  }),
  item({
    slug: "neusoft-neuviz-128",
    name: "Neusoft NeuViz 128 — Tomógrafo",
    specialty: "Tomografia",
    modality: "TC 128",
    short_description:
      "TC 128 cortes para estudios avanzados con mayor cobertura y velocidad de adquisición.",
    highlights: ["128 cortes", "Alta productividad", "Integración PACS", "Representación Neusoft"],
    technical_specs: { Plataforma: "NeuViz 128 · Neusoft", Cortes: "128", Tipo: "Tomógrafo computado" },
    images: ["neuviz-128.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 380000, cost_price_usd: 304000, commission_percent: 7.5, default_financing_notes: "Proyecto llave en mano." },
  }),
  item({
    slug: "neusoft-neuviz-glory-256",
    name: "Neusoft NeuViz Glory 256 — Tomógrafo",
    specialty: "Tomografia",
    modality: "TC 256",
    short_description:
      "Plataforma NeuViz Glory 256 cortes orientada a centros de alta complejidad y volúmenes exigentes.",
    highlights: ["256 cortes", "Alta complejidad", "Cadena de imagen HD", "Soporte oficial"],
    technical_specs: { Plataforma: "NeuViz Glory 256 · Neusoft", Cortes: "256", Tipo: "Tomógrafo computado" },
    images: ["neuviz-glory-256.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 520000, cost_price_usd: 416000, commission_percent: 7, default_financing_notes: "Proyecto institucional." },
  }),
  item({
    slug: "neusoft-neuviz-epoch-512",
    name: "Neusoft NeuViz Epoch 512 — Tomógrafo",
    specialty: "Tomografia",
    modality: "TC 512",
    short_description:
      "Flagship NeuViz Epoch 512 cortes: máxima performance de la familia Neusoft para instituciones de referencia.",
    highlights: ["512 cortes", "Plataforma flagship", "Alta definición", "Proyectos llave en mano"],
    technical_specs: { Plataforma: "NeuViz Epoch 512 · Neusoft", Cortes: "512", Tipo: "Tomógrafo computado" },
    images: ["neuviz-epoch-512.png"],
    brochure: TRI_BROCHURE,
    featured: true,
    pricing: { list_price_usd: 780000, cost_price_usd: 624000, commission_percent: 6.5, default_financing_notes: "Proyecto institucional." },
  }),
  item({
    slug: "neusoft-superstar-035t",
    name: "Neusoft SuperStar 0.35T — Resonador magnético",
    specialty: "Resonancia",
    modality: "RM 0.35T",
    short_description:
      "Resonador magnético abierto 0.35T para estudios de rutina con mayor confort del paciente y menor costo de instalación.",
    highlights: ["RM 0.35T", "Diseño abierto / confort", "Menor complejidad de obra", "Representación Neusoft"],
    technical_specs: { Plataforma: "SuperStar 0.35T · Neusoft", Campo: "0.35 T", Tipo: "Resonancia magnética" },
    images: ["superstar-035t.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 420000, cost_price_usd: 336000, commission_percent: 7, default_financing_notes: "Incluye jaula Faraday a cotizar." },
  }),
  item({
    slug: "neusoft-neumr-15t",
    name: "Neusoft NeuMR 1.5T — Resonador magnético",
    specialty: "Resonancia",
    modality: "RM 1.5T",
    short_description:
      "Resonancia 1.5T de alto rendimiento clínico para neuro, MSK y cuerpo completo en centros de referencia.",
    highlights: ["RM 1.5T", "Alta calidad de imagen", "Aplicaciones clínicas amplias", "Proyecto con Faraday"],
    technical_specs: { Plataforma: "NeuMR 1.5T · Neusoft", Campo: "1.5 T", Tipo: "Resonancia magnética" },
    images: ["neumr-15t.png"],
    brochure: TRI_BROCHURE,
    featured: true,
    pricing: { list_price_usd: 980000, cost_price_usd: 784000, commission_percent: 6, default_financing_notes: "Proyecto institucional completo." },
  }),
  item({
    slug: "neusoft-neuangio-30c",
    name: "Neusoft NeuAngio 30C — Angiógrafo",
    specialty: "Angiografia",
    modality: "Angiógrafo C",
    short_description:
      "Sistema de angiografía Neusoft NeuAngio 30C para procedimientos vasculares e intervencionismo.",
    highlights: ["Angiografía digital", "Uso intervencionista", "Integración de sala", "Soporte TriDiagnos"],
    technical_specs: { Plataforma: "NeuAngio 30C · Neusoft", Tipo: "Angiógrafo" },
    images: ["neuangio-30c.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 650000, cost_price_usd: 520000, commission_percent: 6.5, default_financing_notes: "Sala de hemodinamia a cotizar." },
  }),
  item({
    slug: "neusoft-neuangio-30f",
    name: "Neusoft NeuAngio 30F — Angiógrafo",
    specialty: "Angiografia",
    modality: "Angiógrafo F",
    short_description:
      "Angiógrafo NeuAngio 30F para laboratorios de hemodinamia con flujo de trabajo digital avanzado.",
    highlights: ["Angiografía digital", "Configuración 30F", "Uso en hemodinamia", "Representación Neusoft"],
    technical_specs: { Plataforma: "NeuAngio 30F · Neusoft", Tipo: "Angiógrafo" },
    images: ["neuangio-30f.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 720000, cost_price_usd: 576000, commission_percent: 6.5, default_financing_notes: "Sala de hemodinamia a cotizar." },
  }),
  item({
    slug: "neusoft-neuecho-22",
    name: "Neusoft NeuEcho 22 — Ecógrafo",
    specialty: "Ecografia",
    modality: "Cart",
    short_description: "Ecógrafo Neusoft NeuEcho 22 para diagnóstico multipropósito en consultorio y hospital.",
    highlights: ["Ecógrafo cart", "Aplicaciones múltiples", "Flujo clínico ágil", "Marca Neusoft"],
    technical_specs: { Plataforma: "NeuEcho 22 · Neusoft", Tipo: "Ecógrafo" },
    images: ["neuecho-22.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 28000, cost_price_usd: 21000, commission_percent: 10, default_financing_notes: "Configuración de probes a medida." },
  }),
  item({
    slug: "neusoft-neuecho-10",
    name: "Neusoft NeuEcho 10 — Ecógrafo",
    specialty: "Ecografia",
    modality: "Cart",
    short_description: "Ecógrafo NeuEcho 10, opción accesible de la línea Neusoft para diagnóstico general.",
    highlights: ["Entrada de línea Neusoft", "Diagnóstico general", "Fácil operación", "Soporte local"],
    technical_specs: { Plataforma: "NeuEcho 10 · Neusoft", Tipo: "Ecógrafo" },
    images: ["neuecho-10.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 18000, cost_price_usd: 13500, commission_percent: 11, default_financing_notes: "Ideal para consultorio." },
  }),
  item({
    slug: "neusoft-finus-70",
    name: "Neusoft Finus 70 — Ecógrafo",
    specialty: "Ecografia",
    modality: "Premium",
    short_description: "Ecógrafo Finus 70 de mayor performance para especialidades exigentes.",
    highlights: ["Alta performance", "Imagen avanzada", "Uso multidisciplinario", "Marca Neusoft"],
    technical_specs: { Plataforma: "Finus 70 · Neusoft", Tipo: "Ecógrafo" },
    images: ["finus-70.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 42000, cost_price_usd: 31500, commission_percent: 10, default_financing_notes: "Probes según especialidad." },
  }),
  item({
    slug: "neusoft-finus-50",
    name: "Neusoft Finus 50 — Ecógrafo",
    specialty: "Ecografia",
    modality: "Cart",
    short_description: "Ecógrafo Finus 50 con balance de calidad de imagen y costo operativo.",
    highlights: ["Balance costo/performance", "Cart clínico", "DICOM según config", "Soporte TriDiagnos"],
    technical_specs: { Plataforma: "Finus 50 · Neusoft", Tipo: "Ecógrafo" },
    images: ["finus-50.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 32000, cost_price_usd: 24000, commission_percent: 10, default_financing_notes: "Probes según especialidad." },
  }),
  item({
    slug: "chison-sonoair-60",
    name: "CHISON SonoAir 60 — Ultrasonido ultraportátil",
    specialty: "Ecografia",
    modality: "Ultraportátil",
    short_description:
      "Ultrasonido ultraportátil CHISON SonoAir 60 con panel completo de controles para point-of-care y guardia.",
    highlights: ["Formato ultraportátil", "Controles físicos + pantalla", "Ideal POC/guardia", "Línea CHISON"],
    technical_specs: { Plataforma: "SonoAir 60 · CHISON", Tipo: "Ultrasonido ultraportátil" },
    images: ["sonoair-60.png"],
    brochure: TRI_BROCHURE,
    featured: true,
    pricing: { list_price_usd: 16500, cost_price_usd: 12300, commission_percent: 12, default_financing_notes: "Excelente para movilidad." },
  }),
  item({
    slug: "chison-sonobook-9",
    name: "CHISON SonoBook 9 — Ultrasonido ultraportátil",
    specialty: "Ecografia",
    modality: "Notebook",
    short_description:
      "SonoBook 9 ultraportátil tipo notebook con set de probes para práctica clínica ágil.",
    highlights: ["Notebook clínico", "Incluye probes en configuración", "Alta movilidad", "CHISON"],
    technical_specs: { Plataforma: "SonoBook 9 · CHISON", Tipo: "Ultrasonido ultraportátil" },
    images: ["sonobook-9.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 14500, cost_price_usd: 10800, commission_percent: 12, default_financing_notes: "Configuración de probes." },
  }),
  item({
    slug: "chison-xbit-9",
    name: "CHISON XBit 9 — Ultrasonido",
    specialty: "Ecografia",
    modality: "Cart/Portátil",
    short_description: "Sistema CHISON XBit 9 para diagnóstico ecográfico versátil.",
    highlights: ["Línea CHISON", "Versatilidad clínica", "Imagen moderna", "Soporte TriDiagnos"],
    technical_specs: { Plataforma: "XBit 9 · CHISON", Tipo: "Ultrasonido" },
    images: ["xbit-9.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 22000, cost_price_usd: 16500, commission_percent: 11, default_financing_notes: "Probes a medida." },
  }),
  item({
    slug: "chison-sonomax-7",
    name: "CHISON SonoMax 7 — Ecógrafo cart premium",
    specialty: "Ecografia",
    modality: "Cart premium",
    short_description:
      "Ecógrafo cart premium con plataforma MAX++: claridad FHI+, precisión multi-frecuencia y beamforming coherente.",
    highlights: [
      "Cart premium con monitor + touchscreen",
      "MAX Clarity / Precision / Performance",
      "Diseño ergonómico clínico",
      "Ideal para alta demanda",
    ],
    technical_specs: {
      Plataforma: "SonoMax 7 · CHISON",
      Tipo: "Ultrasonido cart-based premium",
      "Plataforma de imagen": "MAX++",
    },
    images: ["sonomax-7-clean.jpg", "sonomax-7.png"],
    brochure: "132643_a9ee9d94_SonoMax_7_Catalogue.pdf",
    featured: true,
    pricing: { list_price_usd: 48000, cost_price_usd: 36000, commission_percent: 10, default_financing_notes: "Probes según especialidad." },
  }),
  item({
    slug: "chison-sonoair-30",
    name: "CHISON SonoAir 30 — Ultrasonido portátil",
    specialty: "Ecografia",
    modality: "Portátil notebook",
    short_description:
      "Ultrasonido ultraportátil notebook que redefine el point-of-care: liviano, ergonómico y con probes de alta eficiencia.",
    highlights: [
      "Formato notebook ultradelgado",
      "Uso en carrito o escritorio",
      "Orientado a POC y guardia",
      "Experiencia HMI CHISON",
    ],
    technical_specs: { Plataforma: "SonoAir 30 · CHISON", Tipo: "Ultrasonido portátil notebook" },
    images: ["sonoair-30-clean.jpg", "sonoair-30-use.png"],
    brochure: "SonoAir-30-Catalogue__1_.pdf",
    featured: true,
    pricing: { list_price_usd: 18500, cost_price_usd: 13800, commission_percent: 12, default_financing_notes: "Puerta de entrada móvil." },
  }),
  item({
    slug: "osteosys-primus",
    name: "OsteoSys PRIMUS — DXA de cuerpo entero",
    specialty: "Densimetria",
    modality: "DXA cuerpo entero",
    short_description:
      "Densitometría DXA fan-beam de cuerpo entero: composición corporal, LVA, análisis de cadera y reportes DICOM.",
    highlights: [
      "Evaluación corporal completa",
      "Composición corporal precisa",
      "LVA y análisis de cadera",
      "Escaneo rápido ~25 s",
    ],
    technical_specs: {
      Plataforma: "PRIMUS · OsteoSys",
      Tecnología: "DXA fan-beam cuerpo entero",
      "Tiempo fémur/columna": "≈ 25 s",
      DICOM: "Storage / Print",
    },
    images: ["primus-clean.jpg", "primus.png"],
    brochure: "Primus-Esp__1_.pdf",
    featured: true,
    pricing: { list_price_usd: 52000, cost_price_usd: 39000, commission_percent: 10, default_financing_notes: "Centros de osteoporosis / deporte." },
  }),
  item({
    slug: "osteosys-dexxum-t",
    name: "OsteoSys DEXXUM T — DXA axial",
    specialty: "Densimetria",
    modality: "DXA axial",
    short_description:
      "Densitómetro axial compacto para columna, fémur dual y antebrazo, con alta reproducibilidad y calibración automática.",
    highlights: [
      "Diseño compacto",
      "Columna / fémur dual / antebrazo",
      "Reproducibilidad ≤ 1% C.V.",
      "Posicionamiento láser",
    ],
    technical_specs: {
      Plataforma: "DEXXUM T · OsteoSys",
      Tecnología: "DXA axial pencil beam",
      Detector: "CdZnTe",
      "Área de escaneo": "580 × 480 mm",
    },
    images: ["dexxum-t-clean.jpg", "dexxum-t.png"],
    brochure: "Dexxum-T__1_.pdf",
    pricing: { list_price_usd: 38000, cost_price_usd: 28500, commission_percent: 10, default_financing_notes: "Consultorio compacto." },
  }),
  item({
    slug: "neusoft-neucare-hd-dr",
    name: "Neusoft NeuCare HD DR — Mamógrafo",
    specialty: "Mamografia",
    modality: "Digital DR",
    short_description: "Mamógrafo digital Neusoft NeuCare HD DR para screening y diagnóstico.",
    highlights: ["Mamografía digital DR", "Alta definición", "Flujo DICOM", "Marca Neusoft"],
    technical_specs: { Plataforma: "NeuCare HD DR · Neusoft", Tipo: "Mamógrafo digital" },
    images: ["neucare-hd-dr.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 145000, cost_price_usd: 116000, commission_percent: 8, default_financing_notes: "Sala de mama a cotizar." },
  }),
  item({
    slug: "villa-melody-iii-ts",
    name: "Villa Melody III TS — Mamógrafo",
    specialty: "Mamografia",
    modality: "Digital",
    short_description:
      "Mamógrafo Villa Melody III TS con estación de trabajo y flujo digital para centros de mama.",
    highlights: ["Línea Villa Sistemi Medicali", "Estación de trabajo incluida en config", "Mamografía digital", "Representación TriDiagnos"],
    technical_specs: { Plataforma: "Melody III TS · Villa", Tipo: "Mamógrafo" },
    images: ["melody-iii-ts.png"],
    brochure: TRI_BROCHURE,
    featured: true,
    pricing: { list_price_usd: 165000, cost_price_usd: 132000, commission_percent: 8, default_financing_notes: "Sala de mama a cotizar." },
  }),
  item({
    slug: "villa-sparkler-rx-rodante",
    name: "Villa Sparkler — Rayos X rodante",
    specialty: "Radiologia",
    modality: "RX rodante",
    short_description:
      "Equipo de rayos X rodante Sparkler para camas, UTI y quirófano con maniobra hospitalaria.",
    highlights: ["RX rodante hospitalario", "Uso en UTI/quirófano", "Línea Villa", "Servicio local"],
    technical_specs: { Plataforma: "Sparkler · Villa", Tipo: "Rayos X rodante" },
    images: ["sparkler-rx-rodante.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 28500, cost_price_usd: 21400, commission_percent: 11, default_financing_notes: "Stock para guardia." },
  }),
  item({
    slug: "browiner-beatle-06",
    name: "Browiner Beatle 06 — Rayos X portátil",
    specialty: "Radiologia",
    modality: "RX portátil",
    short_description: "Sistema de rayos X portátil Beatle 06 para atención móvil y emergencia.",
    highlights: ["RX portátil", "Alta movilidad", "Línea Browiner", "Uso en emergencia"],
    technical_specs: { Plataforma: "Beatle 06 · Browiner", Tipo: "Rayos X portátil" },
    images: ["beatle-06-rx-portatil.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 22000, cost_price_usd: 16500, commission_percent: 11, default_financing_notes: "Ideal emergencia/móvil." },
  }),
  item({
    slug: "eizo-radiforce",
    name: "EIZO RadiForce — Monitor diagnóstico",
    specialty: "Monitores",
    modality: "Diagnóstico",
    short_description:
      "Monitor médico EIZO RadiForce de alta resolución para lectura diagnóstica y entornos clínicos.",
    highlights: ["Monitor diagnóstico", "Alta resolución clínica", "Marca EIZO", "Uso en PACS/workstations"],
    technical_specs: { Plataforma: "RadiForce · EIZO", Tipo: "Monitor médico diagnóstico" },
    images: ["radiforce.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 4800, cost_price_usd: 3600, commission_percent: 12, default_financing_notes: "Accesorio de estación diagnóstica." },
  }),
  item({
    slug: "eizo-curator",
    name: "EIZO CuratOR — Monitor quirúrgico",
    specialty: "Monitores",
    modality: "Quirófano",
    short_description: "Monitor EIZO CuratOR para visualización en quirófano y salas de procedimientos.",
    highlights: ["Uso quirúrgico", "Alta fidelidad de color", "EIZO CuratOR", "Integración de sala"],
    technical_specs: { Plataforma: "CuratOR · EIZO", Tipo: "Monitor quirúrgico" },
    images: ["curator.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 6200, cost_price_usd: 4650, commission_percent: 12, default_financing_notes: "Integración de sala." },
  }),
  item({
    slug: "eizo-flexscan",
    name: "EIZO FlexScan — Monitor clínico",
    specialty: "Monitores",
    modality: "Clínico",
    short_description: "Monitor EIZO FlexScan para estaciones clínicas y revisión de estudios.",
    highlights: ["Estación clínica", "Calidad EIZO", "Ergonomía", "Accesorio de workstation"],
    technical_specs: { Plataforma: "FlexScan · EIZO", Tipo: "Monitor clínico" },
    images: ["flexscan.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 980, cost_price_usd: 720, commission_percent: 14, default_financing_notes: "Accesorio de escritorio clínico." },
  }),
  item({
    slug: "owandy-imax-2d-ceph",
    name: "Owandy I-Max 2D Ceph — Panorámico dental",
    specialty: "Odontologia",
    modality: "2D + Ceph",
    short_description: "Panorámico dental Owandy I-Max 2D Ceph con brazo cefalométrico y posicionamiento face-to-face.",
    highlights: ["Panorámico + Ceph", "Diseño compacto", "Face-to-face", "Línea Owandy"],
    technical_specs: { Plataforma: "I-Max 2D Ceph · Owandy", Tipo: "Panorámico dental" },
    images: ["imax-2d-ceph.png"],
    brochure: "OWANDY_I-MAX__XPRO.pdf",
    pricing: { list_price_usd: 28500, cost_price_usd: 21400, commission_percent: 11, default_financing_notes: "Clínica odontológica." },
  }),
  item({
    slug: "owandy-imax-3d-ceph",
    name: "Owandy I-Max 3D Ceph — Tomógrafo dental CBCT",
    specialty: "Odontologia",
    modality: "3D + Ceph",
    short_description: "CBCT dental Owandy I-Max 3D Ceph: panorámico, cone beam y cefalometría en un sistema 4-en-1.",
    highlights: ["3D Cone Beam + Ceph", "FOV multi-volumen", "QuickVision 3D", "Evolutivo"],
    technical_specs: { Plataforma: "I-Max 3D Ceph · Owandy", Tipo: "Tomógrafo dental / CBCT" },
    images: ["imax-3d-ceph.png"],
    brochure: "OWANDY_I-MAX__XPRO.pdf",
    featured: true,
    pricing: { list_price_usd: 52000, cost_price_usd: 39000, commission_percent: 10, default_financing_notes: "Cirugía guiada / implantes." },
  }),
  item({
    slug: "owandy-imax-3d",
    name: "Owandy I-Max 3D XPRO — Cone Beam dental",
    specialty: "Odontologia",
    modality: "CBCT 3D",
    short_description:
      "I-Max 3D XPRO con sensor Super IGZO, FOV 16×11 a 5×5 cm, resolución 70 μm y ocupación <1 m².",
    highlights: ["Super IGZO", "FOV multi", "70 μm", "Mural o columna"],
    technical_specs: {
      Plataforma: "I-Max 3D XPRO · Owandy",
      Resolución: "70 μm",
      FOV: "16×11 a 5×5 cm",
      Programas: "20 3D + 24 2D",
    },
    images: ["imax-3d.png"],
    brochure: "OWANDY_I-MAX__XPRO.pdf",
    featured: true,
    pricing: { list_price_usd: 42000, cost_price_usd: 31500, commission_percent: 11, default_financing_notes: "Configurable mural/columna." },
  }),
  item({
    slug: "owandy-imax-2d",
    name: "Owandy I-Max PRO — Panorámico dental 2D",
    specialty: "Odontologia",
    modality: "2D",
    short_description: "Panorámico I-Max PRO 2D con sensor CMOS de última generación y 24 programas.",
    highlights: ["24 programas 2D", "Sensor CMOS", "Ultra compacto", "Face-to-face"],
    technical_specs: { Plataforma: "I-Max PRO · Owandy", Tipo: "Panorámico 2D", Programas: "24" },
    images: ["imax-2d.png"],
    brochure: "OWANDY_I-MAX__XPRO.pdf",
    pricing: { list_price_usd: 18500, cost_price_usd: 13800, commission_percent: 12, default_financing_notes: "Entrada a imagen dental." },
  }),
  item({
    slug: "rx-odontologico-pared",
    name: "Rayos X odontológico de pared",
    specialty: "Odontologia",
    modality: "RX intraoral",
    short_description: "Equipo de rayos X odontológico de pared para consultorio dental.",
    highlights: ["Montaje de pared", "Uso odontológico", "Baja ocupación", "Accesorio de consultorio"],
    technical_specs: { Tipo: "Rayos X odontológico", Montaje: "Pared" },
    images: ["rx-odontologico.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 3200, cost_price_usd: 2300, commission_percent: 14, default_financing_notes: "Accesorio odontológico." },
  }),
  item({
    slug: "rx-portatil-odontologico",
    name: "Rayos X odontológico portátil",
    specialty: "Odontologia",
    modality: "RX portátil",
    short_description: "Rayos X odontológico portátil para atención flexible en sillón o múltiples boxes.",
    highlights: ["Portátil", "Uso multi-box", "Odontología", "Alta movilidad"],
    technical_specs: { Tipo: "Rayos X odontológico portátil" },
    images: ["rx-portatil-odonto.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 4100, cost_price_usd: 2950, commission_percent: 14, default_financing_notes: "Accesorio odontológico." },
  }),
  item({
    slug: "escaner-intraoral",
    name: "Escáner intraoral digital",
    specialty: "Odontologia",
    modality: "Escáner",
    short_description: "Escáner intraoral para flujo digital odontológico, impresión 3D y laboratorio.",
    highlights: ["Flujo digital", "STL ready", "Integración laboratorio", "Accesorio premium"],
    technical_specs: { Tipo: "Escáner intraoral dental" },
    images: ["escaner-intraoral.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 9800, cost_price_usd: 7200, commission_percent: 12, default_financing_notes: "Flujo digital odontológico." },
  }),
  item({
    slug: "cr-digitalizador-placas",
    name: "CR — Digitalizador de placas",
    specialty: "Accesorios",
    modality: "CR dental",
    short_description: "Digitalizador CR de placas para transición a imagen digital en odontología/radiología.",
    highlights: ["Digitalización de placas", "Paso a digital", "Accesorio de imagen", "Bajo footprint"],
    technical_specs: { Tipo: "Digitalizador CR de placas" },
    images: ["cr-placas.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 6500, cost_price_usd: 4800, commission_percent: 12, default_financing_notes: "Upgrade digital." },
  }),
  item({
    slug: "bsm-dp-1000-2000",
    name: "BSM DP-1000 / 2000 — Impresora 3D dental",
    specialty: "Odontologia",
    modality: "Impresora 3D",
    short_description: "Impresoras 3D dentales BSM DP-1000/2000 para modelos, guías y flujo CAD/CAM.",
    highlights: ["Impresión 3D dental", "Modelos y guías", "Marca BSM", "Flujo digital"],
    technical_specs: { Plataforma: "DP-1000 / 2000 · BSM", Tipo: "Impresora 3D dental" },
    images: ["dp-1000-2000.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 7800, cost_price_usd: 5600, commission_percent: 13, default_financing_notes: "Laboratorio / clínica digital." },
  }),
  item({
    slug: "bsm-lp-2000",
    name: "BSM LP-2000 — Impresora 3D dental",
    specialty: "Odontologia",
    modality: "Impresora 3D",
    short_description: "Impresora 3D dental LP-2000 para producción de piezas clínicas y de laboratorio.",
    highlights: ["Producción 3D", "Uso clínico/lab", "BSM", "Complemento CAD/CAM"],
    technical_specs: { Plataforma: "LP-2000 · BSM", Tipo: "Impresora 3D dental" },
    images: ["lp-2000.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 9200, cost_price_usd: 6800, commission_percent: 13, default_financing_notes: "Laboratorio digital." },
  }),
  item({
    slug: "laser-hand",
    name: "Láser Hand — Láser médico",
    specialty: "Estetica",
    modality: "Láser",
    short_description: "Sistema láser Hand para aplicaciones clínicas y terapéuticas de la línea representadas.",
    highlights: ["Láser médico", "Uso clínico", "Línea Laser Smile / partners", "Capacitación disponible"],
    technical_specs: { Tipo: "Láser médico", Línea: "Hand" },
    images: ["laser-hand.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 12500, cost_price_usd: 9000, commission_percent: 12, default_financing_notes: "Estética / terapia." },
  }),
  item({
    slug: "hulaser",
    name: "HuLaser — Láser médico",
    specialty: "Estetica",
    modality: "Láser",
    short_description: "Equipos HuLaser para dermatología, fisioterapia y estética.",
    highlights: ["Dermatología / fisioterapia / estética", "Marca HuLaser", "Alta precisión", "Representación TriDiagnos"],
    technical_specs: { Plataforma: "HuLaser", Tipo: "Láser médico" },
    images: ["hulaser.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 15800, cost_price_usd: 11800, commission_percent: 12, default_financing_notes: "Estética médica." },
  }),
  item({
    slug: "asclepion-picostar",
    name: "Asclepion PicoStar — Láser estético",
    specialty: "Estetica",
    modality: "Pico",
    short_description: "Plataforma Asclepion PicoStar de alta precisión para tratamientos estéticos avanzados.",
    highlights: ["Marca alemana Asclepion", "Alta precisión", "Estética avanzada", "Soporte TriDiagnos"],
    technical_specs: { Plataforma: "PicoStar · Asclepion", Tipo: "Láser estético" },
    images: ["picostar.png"],
    brochure: TRI_BROCHURE,
    featured: true,
    pricing: { list_price_usd: 95000, cost_price_usd: 76000, commission_percent: 9, default_financing_notes: "Centro estético premium." },
  }),
  item({
    slug: "asclepion-nanostar",
    name: "Asclepion NanoStar — Láser estético",
    specialty: "Estetica",
    modality: "Nano",
    short_description: "Asclepion NanoStar para dermato-cosmiatría y procedimientos estéticos de precisión.",
    highlights: ["Asclepion", "Dermato-cosmiatría", "Alta precisión", "Línea estética"],
    technical_specs: { Plataforma: "NanoStar · Asclepion", Tipo: "Láser estético" },
    images: ["nanostar.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 78000, cost_price_usd: 62400, commission_percent: 9, default_financing_notes: "Centro estético." },
  }),
  item({
    slug: "asclepion-epilab",
    name: "Asclepion EpiLab — Láser estético",
    specialty: "Estetica",
    modality: "Epilación",
    short_description: "Sistema Asclepion EpiLab orientado a epilación y protocolos estéticos.",
    highlights: ["Epilación / estética", "Asclepion", "Protocolos clínicos", "Capacitación"],
    technical_specs: { Plataforma: "EpiLab · Asclepion", Tipo: "Láser estético" },
    images: ["epilab.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 68000, cost_price_usd: 54400, commission_percent: 9, default_financing_notes: "Centro estético." },
  }),
  item({
    slug: "asclepion-dermablate",
    name: "Asclepion DermaBlate — Láser dermatológico",
    specialty: "Estetica",
    modality: "Dermatología",
    short_description: "DermaBlate Asclepion para procedimientos dermatológicos de alta precisión.",
    highlights: ["Dermatología", "Asclepion Alemania", "Alta precisión", "Uso médico-estético"],
    technical_specs: { Plataforma: "DermaBlate · Asclepion", Tipo: "Láser dermatológico" },
    images: ["dermablate.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 72000, cost_price_usd: 57600, commission_percent: 9, default_financing_notes: "Dermatología estética." },
  }),
  item({
    slug: "asclepion-quadrostar-pro",
    name: "Asclepion QuadroStar Pro — Láser estético",
    specialty: "Estetica",
    modality: "Vascular/estética",
    short_description: "QuadroStar Pro para tratamientos vasculares y estéticos de precisión.",
    highlights: ["QuadroStar Pro", "Vascular / estética", "Asclepion", "Alta precisión"],
    technical_specs: { Plataforma: "QuadroStar Pro · Asclepion", Tipo: "Láser estético" },
    images: ["quadrostar-pro.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 88000, cost_price_usd: 70400, commission_percent: 9, default_financing_notes: "Centro estético premium." },
  }),
  item({
    slug: "laser-estetica-linea",
    name: "Láser estética — Línea Asclepion / partners",
    specialty: "Estetica",
    modality: "Láser",
    short_description: "Soluciones láser estéticas de la cartera TriDiagnos (Asclepion y partners) según protocolo clínico.",
    highlights: ["Cartera estética", "Configuración a medida", "Capacitación", "Respaldo técnico"],
    technical_specs: { Tipo: "Láser estético", Representación: "TriDiagnos" },
    images: ["laser-estetica.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 55000, cost_price_usd: 42000, commission_percent: 10, default_financing_notes: "Según plataforma elegida." },
  }),
  item({
    slug: "slimpec",
    name: "SlimPec — Equipo de estética",
    specialty: "Estetica",
    modality: "Corporal",
    short_description: "Plataforma SlimPec de la línea estética para tratamientos corporales.",
    highlights: ["Estética corporal", "Línea TriDiagnos", "Uso en centros estéticos", "Capacitación"],
    technical_specs: { Plataforma: "SlimPec", Tipo: "Equipo de estética" },
    images: ["slimpec.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 24000, cost_price_usd: 18000, commission_percent: 12, default_financing_notes: "Centro estético." },
  }),
  item({
    slug: "jaula-faraday-rm",
    name: "Jaula de Faraday para resonancia magnética",
    specialty: "Accesorios",
    modality: "Obra / Faraday",
    short_description:
      "Jaulas de Faraday para instalación de resonadores magnéticos: blindaje RF esencial del proyecto de RM.",
    highlights: [
      "Accesorio crítico de instalación RM",
      "Blindaje de radiofrecuencia",
      "Ingeniería de obra",
      "Complemento de SuperStar / NeuMR",
    ],
    technical_specs: { Tipo: "Jaula de Faraday", Aplicación: "Resonancia magnética" },
    images: ["jaula-faraday.png"],
    brochure: TRI_BROCHURE,
    pricing: { list_price_usd: 85000, cost_price_usd: 68000, commission_percent: 8, default_financing_notes: "Se cotiza con el proyecto de RM." },
  }),
];

async function uploadPublicFile(admin, equipmentId, folder, filePath, contentType) {
  const ext = path.extname(filePath).replace(".", "") || "bin";
  const objectPath = `equipment/${equipmentId}/${folder}/${randomUUID()}.${ext}`;
  const bytes = fs.readFileSync(filePath);
  const { error } = await admin.storage
    .from("equipment-media")
    .upload(objectPath, bytes, { contentType, upsert: false });
  if (error) throw new Error(`Upload ${objectPath}: ${error.message}`);
  const { data } = admin.storage.from("equipment-media").getPublicUrl(objectPath);
  return data.publicUrl;
}

function mimeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  if (ext === ".pdf") return "application/pdf";
  return "image/png";
}

async function main() {
  const admin = createClient(
    required("NEXT_PUBLIC_SUPABASE_URL"),
    required("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { autoRefreshToken: false, persistSession: false } },
  );

  console.log(`Catálogo a cargar: ${CATALOG.length} equipos`);
  console.log("1) Borrando catálogo actual…");
  const { data: existing, error: listError } = await admin
    .from("equipment")
    .select("id, slug");
  if (listError) throw new Error(listError.message);
  if (existing?.length) {
    const { error } = await admin
      .from("equipment")
      .delete()
      .in(
        "id",
        existing.map((r) => r.id),
      );
    if (error) throw new Error(error.message);
    console.log(`   Borrados ${existing.length}`);
  }

  console.log("2) Insertando…");
  for (const entry of CATALOG) {
    const id = randomUUID();
    const imageUrls = [];
    for (const imageName of entry.images) {
      const imagePath = path.join(CROPPED, imageName);
      if (!fs.existsSync(imagePath)) throw new Error(`Falta imagen ${imagePath}`);
      imageUrls.push(
        await uploadPublicFile(admin, id, "images", imagePath, mimeFor(imagePath)),
      );
    }

    const brochurePath = path.join(ATTACHMENTS, entry.brochure);
    if (!fs.existsSync(brochurePath)) throw new Error(`Falta brochure ${brochurePath}`);
    const brochureUrl = await uploadPublicFile(
      admin,
      id,
      "brochures",
      brochurePath,
      "application/pdf",
    );

    const payload = {
      id,
      ...entry.equipment,
      image_urls: imageUrls,
      brochure_url: brochureUrl,
      preinstall_doc_url: null,
    };
    const { error: insertError } = await admin.from("equipment").insert(payload);
    if (insertError) throw new Error(`${payload.slug}: ${insertError.message}`);

    const { error: pricingError } = await admin.from("equipment_pricing").upsert(
      { equipment_id: id, ...entry.pricing },
      { onConflict: "equipment_id" },
    );
    if (pricingError) throw new Error(`pricing ${payload.slug}: ${pricingError.message}`);
    console.log(`OK  ${payload.slug}`);
  }

  console.log(`Listo: ${CATALOG.length} productos publicados.`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
