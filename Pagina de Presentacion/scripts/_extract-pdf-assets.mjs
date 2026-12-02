import fs from "node:fs";
import path from "node:path";
import { PDFParse } from "pdf-parse";

const dir =
  "c:/Users/Gloin/.cursor/projects/d-Techni-Biomedical-Pagina-de-Presentacion/attachments/b829d43d-c187-4836-b3f0-c9d957b5ec57";
const out = "scripts/_pdf_extract";
const imgOut = path.join(out, "images");
fs.mkdirSync(imgOut, { recursive: true });

const files = fs
  .readdirSync(dir)
  .filter((f) => f.toLowerCase().endsWith(".pdf"));

for (const file of files) {
  const buf = fs.readFileSync(path.join(dir, file));
  const parser = new PDFParse({ data: buf });
  const safe = file.replace(/[^\w.-]+/g, "_").slice(0, 60);

  try {
    const info = await parser.getInfo?.().catch(() => null);
    const pageCount = info?.total || info?.numPages || 8;
    const last = Math.min(pageCount, 4);
    const shots = await parser.getScreenshot({
      first: 1,
      last,
      scale: 1.6,
      imageBuffer: true,
    });
    const pages = shots.pages || [];
    console.log(safe, "pagesRendered=", pages.length);
    for (const page of pages) {
      const data = page.data || page.buffer || page.image;
      if (!data) {
        console.log("  skip empty", Object.keys(page));
        continue;
      }
      const outBuf = Buffer.isBuffer(data) ? data : Buffer.from(data);
      const n = page.pageNumber || page.page || 0;
      const fileName = `${safe}_p${n}.png`;
      fs.writeFileSync(path.join(imgOut, fileName), outBuf);
      console.log("  wrote", fileName, outBuf.length);
    }
  } catch (error) {
    console.log("ERR", safe, error.message);
  } finally {
    await parser.destroy?.();
  }
}
