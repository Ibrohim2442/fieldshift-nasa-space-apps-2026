import { FileBlob, PresentationFile } from "@oai/artifact-tool";

const path = "C:/Users/Lenovo/Documents/Codex/2026-09-28/hullas-biza-jamoamiza-bilan-nasa-hacatonda/outputs/FieldShift_NASA_Space_Apps_Pitch_v11.pptx";
const deck = await PresentationFile.importPptx(await FileBlob.load(path));
const inspection = await deck.inspect({ kind: "notes", maxChars: 100000 });
const subtitleInspection = await deck.inspect({ kind: "textbox", search: "Tashkent demo point", maxChars: 5000 });
const note = inspection.records.find(record => record.id === "nt/x8f69ofe");
const climateNote = inspection.records.find(record => record.id === "nt/i107q5of");
const subtitle = subtitleInspection.records.find(record => record.slide === 5);
const required = [
  "FieldShift HLS archive fallback (30-sentabr 2026):",
  "41.300000, 69.240000",
  "rotatsiya reytingiga",
  "no-clear-pixel",
  "FieldShift local network diagnosis (30-sentabr 2026):",
];
const missing = required.filter(text => !note?.text.includes(text));
const missingClimate = [
  "FieldShift daily-window caveat (30-sentabr 2026):",
  "460 mm",
  "juft kunlar soni",
  "3.5 oy",
].filter(text => !climateNote?.text.includes(text));
if (deck.slides.items.length !== 8 || missing.length || missingClimate.length) {
  throw new Error(`Final note verification failed. Slides=${deck.slides.items.length}; HLS missing=${missing.join(", ")}; climate missing=${missingClimate.join(", ")}`);
}
if (!subtitle?.text.includes("archived snapshot (29 Sep 2026)")) throw new Error("The slide 5 visible archive label is missing.");
console.log(JSON.stringify({ slides: deck.slides.items.length, hlsAndRuntimeNotesVerified: true, climateNoteVerified: true, visibleArchiveLabelVerified: true, subtitle: subtitle.text, appendedNotes: [required[0], required.at(-1), "FieldShift daily-window caveat (30-sentabr 2026):"] }));
