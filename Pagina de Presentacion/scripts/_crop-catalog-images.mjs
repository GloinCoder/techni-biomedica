/**
 * Recorta fichas de producto (izquierda/derecha) desde páginas del brochure TriDiagnos
 * y recortes específicos de PDFs dedicados.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const OUT = "scripts/_pdf_extract/cropped";
const TRI = "scripts/_pdf_extract/images/tridiagnos_all";
fs.mkdirSync(OUT, { recursive: true });

async function cropFile(input, output, region) {
  await sharp(input)
    .extract(region)
    .resize({ width: 1200, withoutEnlargement: true })
    .png({ quality: 90 })
    .toFile(output);
  console.log("crop", path.basename(output));
}

async function dualCards(pageFile, leftSlug, rightSlug, opts = {}) {
  const input = path.join(TRI, pageFile);
  const meta = await sharp(input).metadata();
  const w = meta.width;
  const h = meta.height;
  const left = {
    left: Math.round(w * (opts.leftX ?? 0.035)),
    top: Math.round(h * (opts.leftY ?? 0.05)),
    width: Math.round(w * (opts.leftW ?? 0.44)),
    height: Math.round(h * (opts.leftH ?? 0.82)),
  };
  const right = {
    left: Math.round(w * (opts.rightX ?? 0.5)),
    top: Math.round(h * (opts.rightY ?? 0.12)),
    width: Math.round(w * (opts.rightW ?? 0.46)),
    height: Math.round(h * (opts.rightH ?? 0.78)),
  };
  await cropFile(input, path.join(OUT, `${leftSlug}.png`), left);
  await cropFile(input, path.join(OUT, `${rightSlug}.png`), right);
}

async function singleCard(pageFile, slug, regionFrac) {
  const input = path.join(TRI, pageFile);
  const meta = await sharp(input).metadata();
  const region = {
    left: Math.round(meta.width * regionFrac.x),
    top: Math.round(meta.height * regionFrac.y),
    width: Math.round(meta.width * regionFrac.w),
    height: Math.round(meta.height * regionFrac.h),
  };
  await cropFile(input, path.join(OUT, `${slug}.png`), region);
}

async function cropAbsolute(inputRel, slug, regionFrac) {
  const input = path.resolve(inputRel);
  const meta = await sharp(input).metadata();
  const region = {
    left: Math.round(meta.width * regionFrac.x),
    top: Math.round(meta.height * regionFrac.y),
    width: Math.round(meta.width * regionFrac.w),
    height: Math.round(meta.height * regionFrac.h),
  };
  await cropFile(input, path.join(OUT, `${slug}.png`), region);
}

await dualCards("p04.png", "neuviz-classic-16", "neuviz-ace-32");
await dualCards("p05.png", "neuviz-64-in", "neuviz-128");
await dualCards("p06.png", "neuviz-glory-256", "neuviz-epoch-512");
await dualCards("p07.png", "superstar-035t", "neumr-15t");
await dualCards("p08.png", "neuangio-30c", "neuangio-30f");
await dualCards("p09.png", "neuecho-22", "neuecho-10");
await dualCards("p10.png", "finus-70", "finus-50");
await dualCards("p11.png", "sonoair-60", "sonobook-9");
await dualCards("p12.png", "xbit-9", "sonomax-7");
await dualCards("p13.png", "primus", "dexxum-t");
await dualCards("p14.png", "neucare-hd-dr", "melody-iii-ts");
await dualCards("p15.png", "sparkler-rx-rodante", "beatle-06-rx-portatil");
await dualCards("p16.png", "radiforce", "curator");
await singleCard("p17.png", "flexscan", { x: 0.28, y: 0.12, w: 0.44, h: 0.75 });
await dualCards("p18.png", "imax-2d-ceph", "imax-3d-ceph");
await dualCards("p19.png", "imax-3d", "imax-2d");
await dualCards("p20.png", "rx-odontologico", "rx-portatil-odonto");
await dualCards("p21.png", "escaner-intraoral", "cr-placas");
await dualCards("p22.png", "dp-1000-2000", "lp-2000");
await dualCards("p23.png", "laser-hand", "hulaser");
await dualCards("p24.png", "picostar", "nanostar");
await dualCards("p25.png", "epilab", "dermablate");
await dualCards("p26.png", "quadrostar-pro", "laser-estetica");
await singleCard("p27.png", "slimpec", { x: 0.28, y: 0.1, w: 0.44, h: 0.78 });
await singleCard("p28.png", "jaula-faraday", { x: 0.18, y: 0.12, w: 0.64, h: 0.7 });

// Recortes dedicados de PDFs individuales (foto de equipo, no página entera)
await cropAbsolute(
  "scripts/_pdf_extract/images/NeuViz-ACE-SP-ES__2_.pdf_p1.png",
  "neuviz-ace-sp",
  { x: 0.02, y: 0.42, w: 0.48, h: 0.5 },
);
await cropAbsolute(
  "scripts/_pdf_extract/images/Primus-Esp__1_.pdf_p1.png",
  "primus-hero",
  { x: 0.18, y: 0.18, w: 0.64, h: 0.7 },
);
await cropAbsolute(
  "scripts/_pdf_extract/images/Dexxum-T__1_.pdf_p1.png",
  "dexxum-t-hero",
  { x: 0.08, y: 0.42, w: 0.84, h: 0.52 },
);
await cropAbsolute(
  "scripts/_pdf_extract/images/132643_a9ee9d94_SonoMax_7_Catalogue.pdf_p1.png",
  "sonomax-7-hero",
  { x: 0.42, y: 0.08, w: 0.52, h: 0.55 },
);
await cropAbsolute(
  "scripts/_pdf_extract/images/SonoAir-30-Catalogue__1_.pdf_p1.png",
  "sonoair-30-hero",
  { x: 0.22, y: 0.18, w: 0.56, h: 0.55 },
);
await cropAbsolute(
  "scripts/_pdf_extract/images/SonoAir-30-Catalogue__1_.pdf_p2.png",
  "sonoair-30-use",
  { x: 0.15, y: 0.05, w: 0.7, h: 0.62 },
);

console.log("Crops listos en", OUT);
