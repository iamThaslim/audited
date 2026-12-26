import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { describeNotes, loadNotes, renderNotePage } from "@/lib/notes";
import { chaptersWithNotes } from "@/lib/portal-notes";

async function buildNotes() {
  const source = path.join(process.cwd(), "data", "portal-notes");
  for (const chapter of chaptersWithNotes) {
    const output = path.join(source, "generated", chapter);
    await mkdir(output, { recursive: true });
    const document = await loadNotes(await readFile(path.join(source, chapter + ".pdf")));
    try {
      const listing = describeNotes(document);
      for (const page of document.pages()) {
        const image = await renderNotePage(page);
        await writeFile(path.join(output, (page.number + 1) + ".webp"), image);
        page.close();
      }
      await writeFile(path.join(output, "pages.json"), JSON.stringify(listing));
      console.log(`Generated ${listing.pages.length} watermarked pages for ${chapter}`);
    } finally {
      document.destroy();
    }
  }
}

buildNotes().catch(error => {
  console.error("Failed to build portal notes", error);
  process.exitCode = 1;
});
