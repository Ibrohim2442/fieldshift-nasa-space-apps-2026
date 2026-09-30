import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FileBlob, PresentationFile } from "@oai/artifact-tool";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const deckPath = path.resolve(buildDir, "../../outputs/FieldShift_NASA_Space_Apps_Pitch_v12.pptx");
const renderDir = path.join(buildDir, "final-render-v12");
const deck = await PresentationFile.importPptx(await FileBlob.load(deckPath));
if (deck.slides.items.length !== 8) throw new Error(`Expected 8 slides, found ${deck.slides.items.length}.`);
await fs.mkdir(renderDir, { recursive: true });
for (let index = 0; index < deck.slides.items.length; index += 1) {
  const image = await deck.slides.items[index].export({ format: "png", scale: 1 });
  const bytes = new Uint8Array(await image.arrayBuffer());
  await fs.writeFile(path.join(renderDir, `slide-${index + 1}.png`), bytes);
}
console.log(JSON.stringify({ renderDir, slides: deck.slides.items.length }, null, 2));
