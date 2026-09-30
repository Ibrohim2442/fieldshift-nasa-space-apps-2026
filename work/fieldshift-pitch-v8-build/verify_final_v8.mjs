import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FileBlob, PresentationFile } from "@oai/artifact-tool";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(buildDir, "../..");
const finalPath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v8.pptx");
const renderDir = path.join(buildDir, "final-render");
await fs.mkdir(renderDir, { recursive: true });
const deck = await PresentationFile.importPptx(await FileBlob.load(finalPath));
if (deck.slides.items.length !== 8) throw new Error("Final deck did not import as 8 slides.");
const inspection = await deck.inspect({ kind: "textbox,notes,chart", maxChars: 200000 });
const records = inspection.records ?? [];
const note = records.find(record => record.id === "nt/x8f69ofe");
if (!note?.text.includes("Mahalliy previewni qayta tekshirish (30-sentabr 2026):") || !note.text.includes("112 kunlik")) {
  throw new Error("Final HLS note is missing or incomplete.");
}
const charts = records.filter(record => record.kind === "chart" && record.slide === 5);
if (charts.length !== 2) throw new Error(`Expected 2 editable charts on slide 5, found ${charts.length}.`);
await fs.writeFile(path.join(renderDir, "final-text-notes.inspect.json"), JSON.stringify(records, null, 2), "utf8");
for (let i = 0; i < 8; i += 1) {
  const image = await deck.slides.getItem(i).export({ format: "png", scale: 1.25 });
  await fs.writeFile(path.join(renderDir, `slide-${String(i + 1).padStart(2, "0")}.png`), new Uint8Array(await image.arrayBuffer()));
}
const montage = await deck.export({ format: "webp", montage: true, scale: 0.75 });
await fs.writeFile(path.join(renderDir, "montage.webp"), new Uint8Array(await montage.arrayBuffer()));
console.log(JSON.stringify({ slideCount: deck.slides.items.length, chartCount: charts.length, noteVerified: true, renderDir }, null, 2));
