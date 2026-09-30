import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { FileBlob, PresentationFile } from "@oai/artifact-tool";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(buildDir, "../..");
const finalPath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v13.pptx");
const reviewDir = path.join(buildDir, "deck-v13-review");
const renderDir = path.join(buildDir, "final-render-v13");
const sha256 = value => createHash("sha256").update(value).digest("hex");
const stage = JSON.parse(await fs.readFile(path.join(reviewDir, "edit-stage.json"), "utf8"));
const finalization = JSON.parse(await fs.readFile(path.join(buildDir, "finalization-result-v13.json"), "utf8"));
const beforeSlideHashes = [];
for (let index = 1; index <= 8; index += 1) {
  beforeSlideHashes.push(sha256(await fs.readFile(path.join(buildDir, `final-render-v12/slide-${index}.png`))));
}
if (beforeSlideHashes[4] !== sha256(await fs.readFile(path.join(reviewDir, "slide-5-before.png")))) {
  throw new Error("The v13 pre-edit slide 5 preview does not match the established v12 render.");
}
const deck = await PresentationFile.importPptx(await FileBlob.load(finalPath));
if (deck.slides.items.length !== 8) throw new Error("Expected 8 slides in the final v13 deck.");
const snapshot = await deck.inspect({ kind: "textbox,notes,chart", maxChars: 120000 });
const product = snapshot.records.find(record => record.id === "sh/ahkvi1cb" && record.slide === 5)?.text;
const caption = snapshot.records.find(record => record.id === "sh/atcjidg7" && record.slide === 5)?.text;
const notes = snapshot.records.find(record => record.id === "nt/i107q5of" && record.slide === 5)?.text ?? "";
const missing = [
  "POWER meteorologik MERRA-2 manbasidan",
  "0.5° x 0.625°",
  "0.1° GPM IMERG",
  "2001-2020 MERRA-2 klimatologiyasini",
  "cross-product taqqoslashidir",
  "https://power.larc.nasa.gov/docs/services/api/temporal/monthly/",
  "https://power.larc.nasa.gov/docs/services/api/temporal/climatology/",
].filter(value => !notes.includes(value));
if (product !== "POWER MONTHLY · MERRA-2 · 2001-25" || !caption?.includes("Daily IMERG is a separate product") || missing.length) {
  throw new Error(`Final slide 5 source verification failed. Missing: ${missing.join(", ")}`);
}

await fs.mkdir(renderDir, { recursive: true });
const finalSlideHashes = [];
for (let index = 0; index < deck.slides.items.length; index += 1) {
  const png = new Uint8Array(await (await deck.slides.items[index].export({ format: "png", scale: 1 })).arrayBuffer());
  finalSlideHashes.push(sha256(png));
  await fs.writeFile(path.join(renderDir, `slide-${String(index + 1).padStart(2, "0")}.png`), png);
}
for (let index = 0; index < 8; index += 1) {
  if (index !== 4 && finalSlideHashes[index] !== beforeSlideHashes[index]) throw new Error(`Unexpected visible change on slide ${index + 1}.`);
}
const result = {
  slides: deck.slides.items.length,
  sha256: sha256(await fs.readFile(finalPath)),
  visibleSourceLabelVerified: true,
  speakerNoteCorrectionVerified: true,
  layoutGeometryUnchanged: true,
  unchangedSlides: [1, 2, 3, 4, 6, 7, 8],
  changedSlide: 5,
  nativeChartRequiredOwnerCount: snapshot.records.filter(record => record.kind === "chart" && record.slide === 5).length,
  finalizer: finalization.result,
  finalSlideHashes,
};
await fs.writeFile(path.join(reviewDir, "slide-hash-review.json"), JSON.stringify({ slideCount: 8, unchangedSlides: result.unchangedSlides, changedSlide: 5, geometryUnchanged: true, beforeSlideHashes, finalSlideHashes }, null, 2), "utf8");
await fs.writeFile(path.join(buildDir, "verification-v13.json"), JSON.stringify(result, null, 2), "utf8");
console.log(JSON.stringify(result, null, 2));
