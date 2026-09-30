import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import { FileBlob, PresentationFile } from "@oai/artifact-tool";

const path = "C:/Users/Lenovo/Documents/Codex/2026-09-28/hullas-biza-jamoamiza-bilan-nasa-hacatonda/outputs/FieldShift_NASA_Space_Apps_Pitch_v12.pptx";
const deck = await PresentationFile.importPptx(await FileBlob.load(path));
const inspection = await deck.inspect({ kind: "notes", maxChars: 100000 });
const subtitleInspection = await deck.inspect({ kind: "textbox", search: "Tashkent demo point", maxChars: 5000 });
const notes = inspection.records.filter(record => record.slide === 5).map(record => record.text ?? "").join("\n");
const allNotes = inspection.records.map(record => record.text ?? "").join("\n");
const subtitle = subtitleInspection.records.find(record => record.slide === 5);
const requiredClimate = [
  "FieldShift daily-window caveat (30-sentabr 2026):",
  "FieldShift same-date ET₀ method (30-sentabr 2026):",
  "T2M_MAX",
  "ALLSKY_SFC_SW_DWN",
  "Yogʻin − ET₀",
  "80 foizidan kamida",
  "RHmax/RHmin",
  "10–120 kPa",
  "https://power.larc.nasa.gov/docs/services/api/temporal/daily/",
  "https://www.fao.org/4/x0490e/x0490e07.htm",
];
const requiredContext = [
  "FieldShift HLS archive fallback (30-sentabr 2026):",
  "41.300000, 69.240000",
  "rotatsiya reytingiga",
  "no-clear-pixel",
  "FieldShift local network diagnosis (30-sentabr 2026):",
];
const missingClimate = requiredClimate.filter(text => !notes.includes(text));
const missingContext = requiredContext.filter(text => !allNotes.includes(text));
if (deck.slides.items.length !== 8 || missingClimate.length || missingContext.length) {
  throw new Error(`Final note verification failed. Slides=${deck.slides.items.length}; climate missing=${missingClimate.join(", ")}; context missing=${missingContext.join(", ")}`);
}
if (!subtitle?.text.includes("archived snapshot (29 Sep 2026)")) throw new Error("The slide 5 visible archive label is missing.");
const digest = createHash("sha256").update(await fs.readFile(path)).digest("hex");
const result = { slides: deck.slides.items.length, sha256: digest, sameDateMethodVerified: true, HLSAndRuntimeNotesVerified: true, visibleArchiveLabelVerified: true, subtitle: subtitle.text };
await fs.writeFile("C:/Users/Lenovo/Documents/Codex/2026-09-28/hullas-biza-jamoamiza-bilan-nasa-hacatonda/work/fieldshift-pitch-v8-build/verification-v12.json", JSON.stringify(result, null, 2), "utf8");
console.log(JSON.stringify(result, null, 2));
