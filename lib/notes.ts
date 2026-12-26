import { PDFiumLibrary, type PDFiumDocument, type PDFiumPage } from "@hyzyla/pdfium";
import sharp from "sharp";
import { noteImageResponse } from "@/lib/notes-response";
import { notesWatermark } from "@/lib/notes-watermark";
import { json, StudyError } from "@/lib/study/http";

let library: Promise<PDFiumLibrary> | undefined;

export async function loadNotes(bytes: Uint8Array) {
  library ??= PDFiumLibrary.init();
  return (await library).loadDocument(bytes);
}

export function describeNotes(document: PDFiumDocument) {
  const pages = [];
  for (const sheet of document.pages()) {
    const { originalWidth, originalHeight } = sheet.getOriginalSize();
    pages.push({ width: originalWidth, height: originalHeight, text: sheet.getText() });
    sheet.close();
  }
  return { pages };
}

export async function renderNotePage(page: PDFiumPage) {
  const { originalWidth, originalHeight } = page.getOriginalSize();
  const scale = 2000 / Math.max(originalWidth, originalHeight);
  const { data, width, height } = await page.render({ scale, render: "bitmap" });
  const watermark = notesWatermark(width, height);
  return sharp(data, { raw: { width, height, channels: 4 } })
    .composite([{ input: Buffer.from(watermark), tile: true, gravity: "northwest" }])
    .webp({ quality: 92 })
    .toBuffer();
}

export async function readNotes(bytes: Uint8Array, page: string | null) {
  const document = await loadNotes(bytes);
  try {
    if (page === null) return json(describeNotes(document));
    const number = Number(page);
    if (!Number.isSafeInteger(number) || number < 1 || number > document.getPageCount()) {
      throw new StudyError("Page not found.", 404);
    }
    return noteImageResponse(await renderNotePage(document.getPage(number - 1)));
  } finally {
    document.destroy();
  }
}
