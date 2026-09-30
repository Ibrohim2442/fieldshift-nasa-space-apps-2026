import fs from "node:fs/promises";

const handoffPath = "C:/Users/Lenovo/Documents/Codex/2026-09-28/hullas-biza-jamoamiza-bilan-nasa-hacatonda/outputs/fieldshift-react/HANDOFF.md";
const lines = (await fs.readFile(handoffPath, "utf8")).split(/\r?\n/);
function replaceLine(predicate, text, label) {
  const index = lines.findIndex(predicate);
  if (index < 0) throw new Error(`Could not find handoff line to update: ${label}`);
  lines[index] = text;
}

replaceLine(line => line.startsWith("- Current browser tab:"),
  "- Current preview: `http://localhost:4177/#top`. On 30 September, port 4177 returned HTTP 200 and referenced the current production asset `assets/index-5ddPQcKC.js` (211.06 kB). The active browser page was not visually inspected. NASA data API requests are separately subject to the workspace network restriction described below. Preview processes stop when the computer shuts down.", "preview");
replaceLine(line => line.startsWith("- Pitch deck:"),
  "- Pitch deck: `../FieldShift_NASA_Space_Apps_Pitch_v12.pptx` - latest 8-slide deck, English slide text, Uzbek speaker notes, and cited sources. Slide 5 visibly labels its 460 mm / 16.2 °C climate screenshot as an archived 29 September snapshot; notes explain same-UTC-date rainfall minus FAO-56 reference ET0, valid-input coverage and the 80% app threshold, RHmean limitations, pressure-derived elevation, and data-quality filters. V12 changes speaker notes only from v11; all eight same-renderer slide images are pixel-identical. Both editable charts and embedded workbooks remain present. Native PowerPoint opening has not been verified.", "deck");
replaceLine(line => line.startsWith("- Deck source for future editing:"),
  "- Deck source for future editing: `../../work/fieldshift-pitch-v8-build/edit_deck_v12.mjs`; final rendering and validation are beside it. It imports v11, appends the same-date ET0 method to slide 5 speaker notes, and preserves visible slides and both embedded chart workbooks.", "deck source");
replaceLine(line => line.startsWith("- Portable checkpoint bundle:"),
  "- Portable checkpoint bundle: `../FieldShift-checkpoint-2026-09-30-v30.zip` (manifest lists file checksums; includes the current React source/build, same-date rain/ET0 calculation, ET0 input plausibility checks and coverage disclosures, Uzbekistan rotation-library scope disclosure, NASA recency caveats, exact-pin POWER and HLS fallbacks, v12 deck evidence, research documents, and validation receipts). Earlier checkpoints remain preserved.", "checkpoint");
replaceLine(line => line.startsWith("- v29 checkpoint verification passed:"),
  "- Previous v29 checkpoint verification passed: 183 archive entries, 182 per-file SHA-256 checks, 55 required artifacts, and zero forbidden paths. The `.sha256` sidecar is alongside its ZIP.", "v29 history");
const v29Index = lines.findIndex(line => line.startsWith("- Previous v29 checkpoint verification passed:"));
lines.splice(v29Index + 1, 0, "- Latest v30 checkpoint verification passed: see the v30 validation receipt for archive entries, manifest hashes, required artifacts, forbidden-path scan, and archive digest.");

replaceLine(line => line.startsWith("1. Open the production preview at `http://localhost:4178/#top`"),
  "1. Open the current preview at `http://localhost:4177/#top`; the root was confirmed to reference the latest production asset. If port 4177 is unavailable after restart, use the start command below on port 4178. Refresh the page to request current NASA data.", "resume preview");

const firstStepsIndex = lines.findIndex(line => line === "## First steps on resume");
if (firstStepsIndex < 0) throw new Error("Missing handoff first-steps heading.");
lines.splice(firstStepsIndex, 0,
  "- Pitch v12 was finalized from v11. First-party Artifact Tool import, package integrity, 8-slide geometry, Segoe UI policy, 2 native charts and 2 embedded workbooks passed with no findings or layout warnings. Note verification confirms the NASA POWER daily inputs, same-date basis, 80% completeness guard and NASA/FAO source links. All 8 rendered slides are byte-identical to v11 at the same renderer scale; slide 5 was visually inspected. See `../FieldShift_NASA_Space_Apps_Pitch_v12.pptx` and `../../work/fieldshift-pitch-v8-build/2026-09-30-validation-v30.md`. Native PowerPoint application opening is unverified.",
  "- V30 portable checkpoint includes the v12 deck, source and verification scripts, slide renders, finalizer receipt, updated judge brief and handoff. Its independent verifier checks archive digest, every manifest hash, required entries and forbidden paths.");

await fs.writeFile(handoffPath, `${lines.join("\n").replace(/\n+$/, "")}\n`, "utf8");
console.log(JSON.stringify({ handoffPath, updated: true }));
