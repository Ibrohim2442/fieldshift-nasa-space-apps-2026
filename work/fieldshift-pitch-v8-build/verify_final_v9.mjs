import { FileBlob, PresentationFile } from "@oai/artifact-tool";

const path = "C:/Users/Lenovo/Documents/Codex/2026-09-28/hullas-biza-jamoamiza-bilan-nasa-hacatonda/outputs/FieldShift_NASA_Space_Apps_Pitch_v9.pptx";
const deck = await PresentationFile.importPptx(await FileBlob.load(path));
const inspection = await deck.inspect({ kind: "notes", maxChars: 100000 });
const note = inspection.records.find(record => record.id === "nt/x8f69ofe");
const required = [
  "FieldShift HLS archive fallback (30-sentabr 2026):",
  "41.300000, 69.240000",
  "rotatsiya reytingiga",
  "no-clear-pixel",
];
const missing = required.filter(text => !note?.text.includes(text));
if (deck.slides.items.length !== 8 || missing.length) {
  throw new Error(`Final note verification failed. Slides=${deck.slides.items.length}; missing=${missing.join(", ")}`);
}
console.log(JSON.stringify({ slides: deck.slides.items.length, notesVerified: true, appendedNote: required[0] }));
