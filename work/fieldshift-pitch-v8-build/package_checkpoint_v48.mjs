import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(buildDir, "../..");
const outputDir = path.join(workspaceDir, "outputs");
const zipPath = path.join(outputDir, "FieldShift-checkpoint-2026-09-30-v48.zip");
const replaceExisting = process.argv.includes("--replace-existing");
if (await fs.stat(zipPath).then(() => true).catch(() => false)) {
  if (!replaceExisting) throw new Error(`Checkpoint already exists: ${zipPath}`);
  const currentBytes = await fs.readFile(zipPath);
  const currentHash = createHash("sha256").update(currentBytes).digest("hex");
  const currentSidecar = (await fs.readFile(`${zipPath}.sha256`, "utf8")).trim().split(/\s+/)[0];
  if (currentHash !== currentSidecar) throw new Error("Refusing to replace a v48 checkpoint whose current archive does not match its sidecar.");
}

const zip = new JSZip();
const included = new Map();
async function addFile(localPath, archivePath) {
  if (included.has(archivePath)) throw new Error(`Duplicate archive path: ${archivePath}`);
  const bytes = await fs.readFile(localPath);
  included.set(archivePath, bytes);
  zip.file(archivePath, bytes);
}
async function addAppTree(localDir, archiveDir) {
  for (const entry of await fs.readdir(localDir, { withFileTypes: true })) {
    if (/^\.env(?:\.|$)/i.test(entry.name) || ["node_modules", ".git", ".fieldshift-build-v33", ".fieldshift-build-v33-min"].includes(entry.name)) continue;
    const localPath = path.join(localDir, entry.name);
    const archivePath = `${archiveDir}/${entry.name}`;
    if (entry.isDirectory()) await addAppTree(localPath, archivePath);
    else if (entry.isFile()) await addFile(localPath, archivePath);
  }
}

await addAppTree(path.join(outputDir, "fieldshift-react"), "outputs/fieldshift-react");
for (const name of [
  "FieldShift_Judge_Brief_UZ_EN.md",
  ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(number => `FieldShift_NASA_Space_Apps_Pitch_v${number}.pptx`),
]) await addFile(path.join(outputDir, name), `outputs/${name}`);

const previousBuildDir = path.join(workspaceDir, "work/fieldshift-pitch-v7-build");
for (const name of ["hls_field_live_probe.mjs", "appeears_hls_metadata_probe.mjs"]) {
  await addFile(path.join(previousBuildDir, name), `work/fieldshift-pitch-v7-build/${name}`);
}
const snapshotPath = path.join(workspaceDir, "work/fieldshift-pitch-v4-build/hls-snapshot-41.3-69.24.json");
await addFile(snapshotPath, "work/fieldshift-pitch-v4-build/hls-snapshot-41.3-69.24.json");
for (const name of [
  "README.md",
  "capture_power_monthly_demo.mjs",
  "power-monthly-demo-capture-2026-09-30.json",
  "capture_power_daily_units.mjs",
  "power-daily-units-capture-2026-09-30.json",
  "edit_deck_v8.mjs",
  "verify_final_v8.mjs",
  "edit_deck_v9.mjs",
  "verify_final_v9.mjs",
  "edit_deck_v10.mjs",
  "verify_final_v10.mjs",
  "verify_deck_render_v10.mjs",
  "edit_deck_v11.mjs",
  "verify_final_v11.mjs",
  "verify_deck_render_v11.mjs",
  "edit_deck_v12.mjs",
  "verify_final_v12.mjs",
  "render_deck_v12.mjs",
  "verify_deck_render_v12.mjs",
  "edit_deck_v13.mjs",
  "finalize_deck_v13.mjs",
  "verify_final_v13.mjs",
  "update_handoff_v30.mjs",
  "prepare_checkpoint_v30.mjs",
  "package_checkpoint_v30.mjs",
  "verify_checkpoint_v30.mjs",
  "update_handoff_v31.mjs",
  "prepare_checkpoint_v31.mjs",
  "package_checkpoint_v31.mjs",
  "verify_checkpoint_v31.mjs",
  "prepare_checkpoint_v32.mjs",
  "package_checkpoint_v32.mjs",
  "verify_checkpoint_v32.mjs",
  "prepare_checkpoint_v33.mjs",
  "package_checkpoint_v33.mjs",
  "verify_checkpoint_v33.mjs",
  "prepare_checkpoint_v34.mjs",
  "package_checkpoint_v34.mjs",
  "verify_checkpoint_v34.mjs",
  "prepare_checkpoint_v35.mjs",
  "package_checkpoint_v35.mjs",
  "verify_checkpoint_v35.mjs",
  "prepare_checkpoint_v36.mjs",
  "package_checkpoint_v36.mjs",
  "verify_checkpoint_v36.mjs",
  "prepare_checkpoint_v37.mjs",
  "package_checkpoint_v37.mjs",
  "verify_checkpoint_v37.mjs",
  "prepare_checkpoint_v38.mjs",
  "package_checkpoint_v38.mjs",
  "verify_checkpoint_v38.mjs",
  "prepare_checkpoint_v39.mjs",
  "package_checkpoint_v39.mjs",
  "verify_checkpoint_v39.mjs",
  "prepare_checkpoint_v40.mjs",
  "package_checkpoint_v40.mjs",
  "verify_checkpoint_v40.mjs",
  "prepare_checkpoint_v41.mjs",
  "package_checkpoint_v41.mjs",
  "verify_checkpoint_v41.mjs",
  "prepare_checkpoint_v42.mjs",
  "package_checkpoint_v42.mjs",
  "verify_checkpoint_v42.mjs",
  "prepare_checkpoint_v43.mjs",
  "package_checkpoint_v43.mjs",
  "verify_checkpoint_v43.mjs",
  "prepare_checkpoint_v44.mjs",
  "package_checkpoint_v44.mjs",
  "verify_checkpoint_v44.mjs",
  "prepare_checkpoint_v45.mjs",
  "package_checkpoint_v45.mjs",
  "verify_checkpoint_v45.mjs",
  "prepare_checkpoint_v46.mjs",
  "package_checkpoint_v46.mjs",
  "verify_checkpoint_v46.mjs",
  "prepare_checkpoint_v47.mjs",
  "package_checkpoint_v47.mjs",
  "verify_checkpoint_v47.mjs",
  "prepare_checkpoint_v48.mjs",
  "package_checkpoint_v48.mjs",
  "verify_checkpoint_v48.mjs",
  "update_rotation_scope_copy.mjs",
  "package_checkpoint_v14.mjs",
  "package_checkpoint_v15.mjs",
  "package_checkpoint_v16.mjs",
  "package_checkpoint_v17.mjs",
  "package_checkpoint_v18.mjs",
  "package_checkpoint_v19.mjs",
  "package_checkpoint_v20.mjs",
  "package_checkpoint_v21.mjs",
  "package_checkpoint_v22.mjs",
  "package_checkpoint_v23.mjs",
  "package_checkpoint_v24.mjs",
  "package_checkpoint_v25.mjs",
  "package_checkpoint_v26.mjs",
  "package_checkpoint_v27.mjs",
  "package_checkpoint_v28.mjs",
  "package_checkpoint_v29.mjs",
  "verify_checkpoint_v18.mjs",
  "verify_checkpoint_v19.mjs",
  "verify_checkpoint_v20.mjs",
  "verify_checkpoint_v21.mjs",
  "verify_checkpoint_v22.mjs",
  "verify_checkpoint_v23.mjs",
  "verify_checkpoint_v24.mjs",
  "verify_checkpoint_v25.mjs",
  "verify_checkpoint_v26.mjs",
  "verify_checkpoint_v27.mjs",
  "verify_checkpoint_v28.mjs",
  "verify_checkpoint_v29.mjs",
  "2026-09-30-validation.md",
  "2026-09-30-validation-v15.md",
  "2026-09-30-validation-v16.md",
  "2026-09-30-validation-v17.md",
  "2026-09-30-validation-v18.md",
  "2026-09-30-validation-v19.md",
  "2026-09-30-validation-v20.md",
  "2026-09-30-validation-v21.md",
  "2026-09-30-validation-v22.md",
  "2026-09-30-validation-v23.md",
  "2026-09-30-validation-v24.md",
  "2026-09-30-validation-v25.md",
  "2026-09-30-validation-v26.md",
  "2026-09-30-validation-v27.md",
  "2026-09-30-validation-v28.md",
  "2026-09-30-validation-v29.md",
  "2026-09-30-validation-v30.md",
  "2026-09-30-validation-v31.md",
  "2026-09-30-validation-v32.md",
  "2026-09-30-validation-v33.md",
  "2026-09-30-validation-v34.md",
  "2026-09-30-validation-v35.md",
  "2026-09-30-validation-v36.md",
  "2026-09-30-validation-v37.md",
  "2026-09-30-validation-v38.md",
  "2026-09-30-validation-v39.md",
  "2026-09-30-validation-v40.md",
  "2026-09-30-validation-v41.md",
  "2026-09-30-validation-v42.md",
  "2026-09-30-validation-v43.md",
  "2026-09-30-validation-v44.md",
  "2026-09-30-validation-v45.md",
  "2026-09-30-validation-v46.md",
  "2026-09-30-validation-v47.md",
  "2026-09-30-validation-v48.md",
  "chart-1.xlsx",
  "chart-2.xlsx",
  ".codex-finalizer/FieldShift_NASA_Space_Apps_Pitch_v8.validation.json",
  ".codex-finalizer-v9/FieldShift_NASA_Space_Apps_Pitch_v9.validation.json",
  "finalization-result-v9.json",
  ".codex-finalizer-v10/FieldShift_NASA_Space_Apps_Pitch_v10.validation.json",
  "finalization-result-v10.json",
  ".codex-finalizer-v11/FieldShift_NASA_Space_Apps_Pitch_v11.validation.json",
  "finalization-result-v11.json",
  ".codex-finalizer-v12/FieldShift_NASA_Space_Apps_Pitch_v12.validation.json",
  "finalization-result-v12.json",
  "verification-v12.json",
  "finalization-result-v13.json",
  "verification-v13.json",
  ".codex-finalizer-v13/FieldShift_NASA_Space_Apps_Pitch_v13.validation.json",
  "final-render/final-text-notes.inspect.json",
  "final-render/montage.webp",
  ...Array.from({ length: 8 }, (_, index) => `final-render/slide-${String(index + 1).padStart(2, "0")}.png`),
  ...Array.from({ length: 8 }, (_, index) => `final-render-v9/slide-${index + 1}.png`),
  ...Array.from({ length: 8 }, (_, index) => `final-render-v10/slide-${index + 1}.png`),
  ...Array.from({ length: 8 }, (_, index) => `final-render-v9-parity/slide-${index + 1}.png`),
  ...Array.from({ length: 8 }, (_, index) => `final-render-v11/slide-${index + 1}.png`),
  ...Array.from({ length: 8 }, (_, index) => `final-render-v12/slide-${index + 1}.png`),
  ...Array.from({ length: 8 }, (_, index) => `final-render-v13/slide-${String(index + 1).padStart(2, "0")}.png`),
  "deck-v13-review/edit-stage.json",
  "deck-v13-review/slide-5-before.png",
  "deck-v13-review/slide-5-before.layout.json",
  "deck-v13-review/slide-5-after.layout.json",
  "deck-v13-review/montage-before.webp",
  "deck-v13-review/montage-after.webp",
  "deck-v13-review/slide-hash-review.json",
  "deck-v12-review/slide-5-before.png",
  "deck-v12-review/slide-5-before.layout.json",
  "deck-v12-review/slide-5-after.png",
  "deck-v12-review/slide-5-after.layout.json",
  "deck-v12-review/montage-before.webp",
  "deck-v12-review/montage-after.webp",
  "deck-v12-review/render-parity-v11-v12.json",
  "deck-v11-review/slide-5-before.png",
  "deck-v11-review/slide-5-before.layout.json",
  "deck-v11-review/slide-5-after.png",
  "deck-v11-review/slide-5-after.layout.json",
]) await addFile(path.join(buildDir, name), `work/fieldshift-pitch-v8-build/${name}`);

const deckPath = path.join(outputDir, "FieldShift_NASA_Space_Apps_Pitch_v13.pptx");
const deckSha256 = createHash("sha256").update(await fs.readFile(deckPath)).digest("hex");
const fileRows = [...included.entries()]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([name, bytes]) => `${createHash("sha256").update(bytes).digest("hex")}  ${bytes.length}  ${name}`);
const manifest = [
  "FieldShift portable checkpoint v48",
  "Created: 30 September 2026 (Asia/Tashkent)",
  "Extract at the workspace root; archive paths preserve the workspace tree.",
  "Contents: current React + TypeScript source and last saved production dist; explicit NASA POWER 2001-2020 climatology provenance and recent GPM IMERG versus MERRA-2 cross-product rainfall context; bilingual judge brief with 2026 criterion crosswalk, paired-day coverage cue, and NASA POWER recency guidance; pitch decks v3-v13; NASA HLS probes and saved raw point response; exact-pin HLS and POWER archive fallback implementations; null-safe NASA POWER processing with separate paired-day and complete ET0-input coverage plus a same-date rain-minus-ET0 balance; NASA GMAO-grounded GWETROOT relative-saturation interpretation with valid/expected-day reporting and an 80% monthly coverage guard shared by recent mean and matched climatology; NASA POWER parameter-unit validation with fail-closed core weather handling and a dated live API metadata capture; NASA Space Apps 2026 dates, challenge identity, and pre-event solution-development gate documented pending Local Lead confirmation; team-facing pre-event preparation checklist with event-rule confirmation, hackathon evidence log, and feedback capture; v12-v13 deck sources, same-date ET0 and MERRA-2 / IMERG note verification, finalization receipts, v11-v12 and v12-v13 same-renderer slide comparison evidence, and all v12-v13 slide renders; v15-v48 research, app, event-readiness, and pitch receipts; source chart workbooks. The minified production dist contains the audited cross-product rainfall caveat and the corrected advisor prompt; build receipt v33 records compiler, bundler, asset, and browser-access evidence.",
  "NASA HLS fallback: the original saved 29 September 2026 successful response for 41.300000, 69.240000, preserved intact (two paired point observations in four scenes; two no-pair scenes; zero request failures). It is a historical point snapshot, only shown after the live point request fails, and never used for field polygons or rotation scores. A successful live no-clear response remains no-clear.",
  "NASA POWER fallback: exact-pin 2001-2025 values rechecked at display precision against the direct NASA response captured 30 September 2026; the raw 325-period response (12 monthly plus annual period 13) and capture script are included. It is not current weather and is not used for other locations or rotation inputs.",
  "Direct Node fetch to the NASA POWER monthly endpoint returned HTTP 200 on 30 September; the prior local API 502 record describes only that earlier preview run and is not evidence of a NASA outage.",
  "Current minified production assets: index-C3PVDqlH.js (217,530 bytes), index-D3qofuTK.css (46,741 bytes), map-vendor-SUIWnIc-.js (297,428 bytes), map-vendor-CIGW-MKW.css (15,607 bytes).",
  "Excludes: .env files, node_modules, and .git metadata.",
  `Pitch deck v13 SHA-256: ${deckSha256}`,
  `Archive file count including this manifest: ${included.size + 1}`,
  "Per-file SHA-256, byte count, and archive path (manifest excludes its own self-hash):",
  ...fileRows,
  "",
].join("\n");
zip.file("CHECKPOINT-MANIFEST.txt", manifest);
const bytes = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 6 } });
await fs.writeFile(zipPath, bytes, replaceExisting ? undefined : { flag: "wx" });

const archiveHash = createHash("sha256").update(bytes).digest("hex");
const reopened = await JSZip.loadAsync(bytes);
const listed = new Set(Object.keys(reopened.files).filter(name => !reopened.files[name].dir));
const expected = new Set([...included.keys(), "CHECKPOINT-MANIFEST.txt"]);
if (listed.size !== expected.size || [...expected].some(name => !listed.has(name))) {
  throw new Error("Archive file list does not match the packaged manifest inputs.");
}
for (const [name, original] of included) {
  const restored = await reopened.file(name).async("nodebuffer");
  const originalHash = createHash("sha256").update(original).digest("hex");
  const restoredHash = createHash("sha256").update(restored).digest("hex");
  if (originalHash !== restoredHash) throw new Error(`SHA-256 mismatch after ZIP round trip: ${name}`);
}
for (const name of listed) {
  if (/(^|\/)(?:\.env(?:\.|$)|node_modules|\.git)(?:\/|$)/i.test(name)) {
    throw new Error(`Excluded content found in archive: ${name}`);
  }
}
const sidecar = `${zipPath}.sha256`;
await fs.writeFile(sidecar, `${archiveHash}  ${path.basename(zipPath)}\n`, replaceExisting ? undefined : { flag: "wx" });
console.log(JSON.stringify({ zipPath, sidecar, fileCount: listed.size, byteCount: bytes.length, archiveSha256: archiveHash, deckSha256 }, null, 2));
