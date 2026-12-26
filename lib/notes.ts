import { PDFiumLibrary, type PDFiumDocument } from "@hyzyla/pdfium";
import sharp from "sharp";
import { json, StudyError } from "@/lib/study/http";

let library: Promise<PDFiumLibrary> | undefined;

async function renderPage(document: PDFiumDocument, number: number) {
  if (!Number.isSafeInteger(number) || number < 1 || number > document.getPageCount()) {
    throw new StudyError("Page not found.", 404);
  }
  const page = document.getPage(number - 1);
  const { originalWidth, originalHeight } = page.getOriginalSize();
  const scale = 2000 / Math.max(originalWidth, originalHeight);
  const { data, width, height } = await page.render({ scale, render: "bitmap" });
  const image = await sharp(data, { raw: { width, height, channels: 4 } }).webp({ quality: 92 }).toBuffer();
  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function readNotes(bytes: Uint8Array, page: string | null) {
  library ??= PDFiumLibrary.init();
  const document = await (await library).loadDocument(bytes);
  try {
    if (page !== null) return await renderPage(document, Number(page));
    const pages = [];
    for (const sheet of document.pages()) {
      const { originalWidth, originalHeight } = sheet.getOriginalSize();
      pages.push({ width: originalWidth, height: originalHeight, text: sheet.getText() });
      sheet.close();
    }
    return json({ pages });
  } finally {
    document.destroy();
  }
}
