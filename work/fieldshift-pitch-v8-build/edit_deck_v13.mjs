import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { FileBlob, PresentationFile } from "@oai/artifact-tool";
import JSZip from "jszip";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(buildDir, "../..");
const sourcePath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v12.pptx");
const rawCandidatePath = path.join(buildDir, "candidate-v13.pptx");
const candidatePath = path.join(buildDir, "candidate-v13-chartfix.pptx");
const reviewDir = path.join(buildDir, "deck-v13-review");
const sha256 = value => createHash("sha256").update(value).digest("hex");

const sourceBytes = await fs.readFile(sourcePath);
const sourceSha256 = sha256(sourceBytes);
const deck = await PresentationFile.importPptx(await FileBlob.load(sourcePath));
if (deck.slides.items.length !== 8) throw new Error("Expected to preserve all 8 slides.");
const before = await deck.inspect({ kind: "textbox,notes", maxChars: 120000 });
const productRecord = before.records.find(record => record.id === "sh/ahkvi1cb" && record.slide === 5);
const captionRecord = before.records.find(record => record.id === "sh/atcjidg7" && record.slide === 5);
const notesRecord = before.records.find(record => record.id === "nt/i107q5of" && record.slide === 5);
if (!productRecord?.text.startsWith("COMPLETE MONTHLY DATA") || !captionRecord?.text.startsWith("Descriptive linear fits;") || !notesRecord?.text.includes("POWER panjara/reanalysis qiymatlari")) {
  throw new Error("The exact slide 5 source label, method caption, or speaker-note correction anchor changed.");
}

await fs.mkdir(reviewDir, { recursive: true });
const slide5 = deck.resolve("sl/i107q5of");
const beforeLayout = JSON.parse(await (await slide5.export({ format: "layout" })).text());
const beforeMontage = new Uint8Array(await (await deck.export({ format: "webp", montage: true, scale: 1 })).arrayBuffer());
const beforeSlideHashes = [];
for (let index = 0; index < deck.slides.items.length; index += 1) {
  const png = new Uint8Array(await (await deck.slides.items[index].export({ format: "png", scale: 1 })).arrayBuffer());
  beforeSlideHashes.push(sha256(png));
  if (index === 4) await fs.writeFile(path.join(reviewDir, "slide-5-before.png"), png);
}
await fs.writeFile(path.join(reviewDir, "montage-before.webp"), beforeMontage);
await fs.writeFile(path.join(reviewDir, "slide-5-before.layout.json"), JSON.stringify(beforeLayout, null, 2), "utf8");

deck.resolve("sh/ahkvi1cb").text = "POWER MONTHLY · MERRA-2 · 2001-25";
deck.resolve("sh/atcjidg7").text = "POWER Monthly MERRA-2 (2001–25). Daily IMERG is a separate product. Linear fits describe the record.";

const note = deck.resolve("nt/i107q5of");
const oldSourceStart = note.text.lastIndexOf("POWER panjara/reanalysis qiymatlari");
const sourcesStart = note.text.indexOf("\n\nSources:", oldSourceStart);
if (oldSourceStart < 0 || sourcesStart < 0) throw new Error("Could not isolate the outdated final source-grid sentence in slide 5 notes.");
const correctedSourceNote = "POWER Monthly'dagi 2001-2025 yog'in va harorat qatorlari NASA POWER meteorologik MERRA-2 manbasidan, 0.5° x 0.625° panjarada keladi. Bu qiymatlar ferma stansiyasi o'lchovi emas. Ilovaning yaqindagi daily yog'ini esa taxminan 0.1° GPM IMERG mahsuloti. IMERG bilan POWER'ning 2001-2020 MERRA-2 klimatologiyasini bir xil mahsulot anomaliyasi sifatida talqin qilmang; ilovadagi farq cross-product taqqoslashidir.";
const oldNotes = note.text;
let nextNotes = `${oldNotes.slice(0, oldSourceStart)}${correctedSourceNote}${oldNotes.slice(sourcesStart)}`;
nextNotes += "\n\nNASA POWER Climatology API: https://power.larc.nasa.gov/docs/services/api/temporal/climatology/\nNASA POWER meteorology climatology metadata: https://www.arcgis.com/home/item.html?id=97423bcb014a4dbbbb30a89c65e9bbcf";
note.setText(nextNotes);
note.setVisible(true);

const after = await deck.inspect({ kind: "textbox,notes", maxChars: 120000 });
const nextProduct = after.records.find(record => record.id === "sh/ahkvi1cb" && record.slide === 5);
const nextCaption = after.records.find(record => record.id === "sh/atcjidg7" && record.slide === 5);
const nextNote = after.records.find(record => record.id === "nt/i107q5of" && record.slide === 5)?.text ?? "";
const requiredClaims = [
  "NASA POWER meteorologik MERRA-2 manbasidan",
  "0.5° x 0.625°",
  "0.1° GPM IMERG",
  "2001-2020 MERRA-2 klimatologiyasini",
  "cross-product taqqoslashidir",
  "https://power.larc.nasa.gov/docs/services/api/temporal/climatology/",
  "https://power.larc.nasa.gov/docs/methodology/data/sources/",
];
const missingClaims = requiredClaims.filter(value => !nextNote.includes(value));
if (nextProduct?.text !== "POWER MONTHLY · MERRA-2 · 2001-25" || !nextCaption?.text.includes("Daily IMERG is a separate product") || missingClaims.length || nextNote.includes("yomg'ir va harorat panjaralari bir xil emas")) {
  throw new Error(`Slide 5 source correction failed. Missing: ${missingClaims.join(", ")}`);
}

const afterLayout = JSON.parse(await (await slide5.export({ format: "layout" })).text());
const geometry = layout => layout.elements.map(({ order, kind, aid, bbox, geometry: shapeGeometry }) => ({ order, kind, aid, bbox, geometry: shapeGeometry }));
if (JSON.stringify(geometry(beforeLayout)) !== JSON.stringify(geometry(afterLayout))) throw new Error("Slide 5 layout geometry changed during text updates.");
await fs.writeFile(path.join(reviewDir, "slide-5-after.layout.json"), JSON.stringify(afterLayout, null, 2), "utf8");
const afterMontage = new Uint8Array(await (await deck.export({ format: "webp", montage: true, scale: 1 })).arrayBuffer());
await fs.writeFile(path.join(reviewDir, "montage-after.webp"), afterMontage);

await (await PresentationFile.exportPptx(deck)).save(rawCandidatePath);

// Preserve the editable slide 5 chart and its embedded workbook parts across the imported-deck export.
const sourcePackage = await JSZip.loadAsync(sourceBytes);
const candidatePackage = await JSZip.loadAsync(await fs.readFile(rawCandidatePath));
const chartParts = [
  "ppt/slides/charts/chart1.xml",
  "ppt/slides/charts/chart2.xml",
  "ppt/slides/charts/_rels/chart1.xml.rels",
  "ppt/slides/charts/_rels/chart2.xml.rels",
  "ppt/embeddings/chart-data-snapshot-001.xlsx",
  "ppt/embeddings/chart-data-snapshot-002.xlsx",
];
for (const part of chartParts) {
  const entry = sourcePackage.file(part);
  if (!entry) throw new Error(`Missing unchanged chart source part: ${part}`);
  candidatePackage.file(part, await entry.async("nodebuffer"));
}
let contentTypes = await candidatePackage.file("[Content_Types].xml").async("string");
if (!/<Default\b[^>]*Extension="xlsx"/.test(contentTypes)) {
  contentTypes = contentTypes.replace("</Types>", '<Default Extension="xlsx" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"/></Types>');
  candidatePackage.file("[Content_Types].xml", contentTypes);
}
await fs.writeFile(candidatePath, await candidatePackage.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 6 } }));

await fs.writeFile(path.join(reviewDir, "edit-stage.json"), JSON.stringify({
  candidatePath,
  sourceSha256,
  slideCount: 8,
  beforeSlideHashes,
  changedSlide: 5,
  unchangedSlides: [1, 2, 3, 4, 6, 7, 8],
  layoutGeometryUnchanged: true,
  visibleSourceLabel: nextProduct.text,
  visibleMethodCaption: nextCaption.text,
  speakerNoteCorrectionVerified: true,
}, null, 2), "utf8");
console.log(JSON.stringify({ candidatePath, sourceSha256, slideCount: 8, visibleSourceLabelVerified: true, speakerNoteCorrectionVerified: true, layoutGeometryUnchanged: true, unchangedSlides: [1, 2, 3, 4, 6, 7, 8] }, null, 2));
