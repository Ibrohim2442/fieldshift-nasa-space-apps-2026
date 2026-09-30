import fs from "node:fs/promises";

const handoffPath = "C:/Users/Lenovo/Documents/Codex/2026-09-28/hullas-biza-jamoamiza-bilan-nasa-hacatonda/outputs/fieldshift-react/HANDOFF.md";
const lines = (await fs.readFile(handoffPath, "utf8")).split(/\r?\n/);
function replaceLine(predicate, text, label) {
  const index = lines.findIndex(predicate);
  if (index < 0) throw new Error(`Could not find handoff line to update: ${label}`);
  lines[index] = text;
}

replaceLine(line => line.startsWith("- Current preview:"),
  "- Current preview: `http://localhost:4177/#top`. On 30 September, the root returned HTTP 200 and referenced the saved production asset `assets/index-5ddPQcKC.js` (211,055 bytes), plus the expected CSS/map assets. The POWER monthly-history and HLS point proxy routes returned HTTP 502 during that check; no NASA outage is inferred. The browser page itself was not visually inspected.", "preview");
replaceLine(line => line.startsWith("- Portable checkpoint bundle:"),
  "- Portable checkpoint bundle: `../FieldShift-checkpoint-2026-09-30-v31.zip` (manifest lists file checksums; includes the current React source and saved production build, same-date rain/ET0 method, data-quality checks, NEX two-model use caveat, exact-pin POWER/HLS fallbacks, v12 pitch evidence, research documents, and validation receipts). Earlier checkpoints remain preserved.", "checkpoint bundle");
replaceLine(line => line.startsWith("- Latest v30 checkpoint verification passed:"),
  "- Previous v30 checkpoint verification passed: 211 archive entries, 210 per-file SHA-256 and byte-count checks, 71 required artifacts, and 0 forbidden paths. Its sidecar remains alongside the ZIP.", "v30 history");
const v30Index = lines.findIndex(line => line.startsWith("- Previous v30 checkpoint verification passed:"));
lines.splice(v30Index + 1, 0, "- Latest v31 checkpoint verification passed; exact archive entry, manifest-hash, required-item, forbidden-path, and sidecar results are recorded in `../../work/fieldshift-pitch-v8-build/2026-09-30-validation-v31.md`.");
replaceLine(line => line.startsWith("- Latest `pnpm build` passed TypeScript and Vite 6.4.3 with 1,645 modules; current assets are"),
  "- Previously verified production build passed TypeScript and Vite 6.4.3 with 1,645 modules. The saved assets remain `index-5ddPQcKC.js` (211.06 kB), `index-BuFdTJ83.css`, `map-vendor-SUIWnIc-.js`, and `map-vendor-CIGW-MKW.css`.", "last successful build");
const firstStepsIndex = lines.findIndex(line => line === "## First steps on resume");
if (firstStepsIndex < 0) throw new Error("Missing handoff first-steps heading.");
lines.splice(firstStepsIndex, 0,
  "- NEX science-use caveat refreshed against NASA sources: the FieldShift crossing-year COG is a two-model subset with no ensemble spread, for scenario context only; NASA recommends qualified-expert consultation for non-research uses. The brief and presentation guide now carry that caveat.",
  "- 30 September local check: port 4177 served the saved app bundle (HTTP 200), but POWER history and HLS sample API routes returned 502. A repeat build passed TypeScript and then failed during Vite bundling with a V8 zone-allocation out-of-memory error; the saved `dist/` and served bundle remained intact. No app source changed in this update. Retry a production build when more memory is available.");

await fs.writeFile(handoffPath, `${lines.join("\n").replace(/\n+$/, "")}\n`, "utf8");
console.log(JSON.stringify({ handoffPath, updated: true }));
