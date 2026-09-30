import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(buildDir, "../..");
const zipPath = path.join(workspaceDir, "outputs/FieldShift-checkpoint-2026-09-30-v47.zip");
const bytes = await fs.readFile(zipPath);
const digest = buffer => createHash("sha256").update(buffer).digest("hex");
const sidecar = (await fs.readFile(`${zipPath}.sha256`, "utf8")).trim().split(/\s+/)[0];
if (digest(bytes) !== sidecar) throw new Error("On-disk archive SHA-256 does not match its sidecar.");

const zip = await JSZip.loadAsync(bytes);
const names = Object.keys(zip.files).filter(name => !zip.files[name].dir);
const manifestFile = zip.file("CHECKPOINT-MANIFEST.txt");
if (!manifestFile) throw new Error("Missing checkpoint manifest.");
const manifest = await manifestFile.async("string");
const declaredCount = Number(manifest.match(/Archive file count including this manifest: (\d+)/)?.[1]);
if (declaredCount !== names.length) throw new Error(`Manifest count ${declaredCount} does not match archive count ${names.length}.`);
const marker = "Per-file SHA-256, byte count, and archive path (manifest excludes its own self-hash):\n";
const rows = [...manifest.slice(manifest.indexOf(marker) + marker.length).matchAll(/^([a-f0-9]{64})  (\d+)  (.+)$/gm)];
if (rows.length !== names.length - 1) throw new Error(`Expected ${names.length - 1} per-file hashes, found ${rows.length}.`);
const expected = new Set(["CHECKPOINT-MANIFEST.txt"]);
for (const [, sha, size, name] of rows) {
  const entry = zip.file(name);
  if (!entry) throw new Error(`Manifest entry is missing from ZIP: ${name}`);
  const data = await entry.async("nodebuffer");
  if (data.length !== Number(size) || digest(data) !== sha) throw new Error(`Content checksum mismatch: ${name}`);
  expected.add(name);
}
if (expected.size !== names.length || names.some(name => !expected.has(name))) throw new Error("Manifest paths do not exactly match archive paths.");
const required = [
  "outputs/fieldshift-react/src/lib/hlsArchiveSnapshot.ts",
  "outputs/fieldshift-react/dist/assets/index-C3PVDqlH.js",
  "outputs/fieldshift-react/dist/index.html",
  "outputs/fieldshift-react/dist/assets/index-D3qofuTK.css",
  "outputs/fieldshift-react/dist/assets/map-vendor-SUIWnIc-.js",
  "outputs/fieldshift-react/dist/assets/map-vendor-CIGW-MKW.css",
  "outputs/fieldshift-react/server/power-history.mjs",
  "outputs/fieldshift-react/server/advisor.mjs",
  "outputs/fieldshift-react/src/lib/power.ts",
  "outputs/fieldshift-react/src/lib/rotations.ts",
  "outputs/fieldshift-react/src/App.tsx",
  "outputs/fieldshift-react/README.md",
  "outputs/fieldshift-react/PRESENTATION.md",
  "outputs/FieldShift_NASA_Space_Apps_Pitch_v10.pptx",
  "outputs/FieldShift_NASA_Space_Apps_Pitch_v11.pptx",
  "outputs/FieldShift_NASA_Space_Apps_Pitch_v12.pptx",
  "outputs/FieldShift_NASA_Space_Apps_Pitch_v13.pptx",
  "outputs/FieldShift_Judge_Brief_UZ_EN.md",
  "outputs/fieldshift-react/NASA_DATA_ROADMAP.md",
  "outputs/fieldshift-react/ROTATION_EVIDENCE_AUDIT.md",
  "outputs/fieldshift-react/HANDOFF.md",
  "work/fieldshift-pitch-v8-build/edit_deck_v10.mjs",
  "work/fieldshift-pitch-v8-build/verify_final_v10.mjs",
  "work/fieldshift-pitch-v8-build/verify_deck_render_v10.mjs",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v21.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v22.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v23.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v24.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v25.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v26.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v27.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v28.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v29.md",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v21.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v22.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v23.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v24.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v25.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v26.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v27.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v28.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v29.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v22.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v23.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v24.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v25.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v26.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v27.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v28.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v29.mjs",
  "work/fieldshift-pitch-v8-build/final-render-v10/slide-6.png",
  "work/fieldshift-pitch-v8-build/final-render-v11/slide-5.png",
  "work/fieldshift-pitch-v8-build/final-render-v9-parity/slide-6.png",
  "work/fieldshift-pitch-v8-build/.codex-finalizer-v10/FieldShift_NASA_Space_Apps_Pitch_v10.validation.json",
  "work/fieldshift-pitch-v8-build/edit_deck_v11.mjs",
  "work/fieldshift-pitch-v8-build/verify_final_v11.mjs",
  "work/fieldshift-pitch-v8-build/verify_deck_render_v11.mjs",
  "work/fieldshift-pitch-v8-build/.codex-finalizer-v11/FieldShift_NASA_Space_Apps_Pitch_v11.validation.json",
  "work/fieldshift-pitch-v8-build/deck-v11-review/slide-5-before.layout.json",
  "work/fieldshift-pitch-v8-build/deck-v11-review/slide-5-after.layout.json",
  "work/fieldshift-pitch-v8-build/update_rotation_scope_copy.mjs",
  "work/fieldshift-pitch-v8-build/edit_deck_v12.mjs",
  "work/fieldshift-pitch-v8-build/verify_final_v12.mjs",
  "work/fieldshift-pitch-v8-build/render_deck_v12.mjs",
  "work/fieldshift-pitch-v8-build/verify_deck_render_v12.mjs",
  "work/fieldshift-pitch-v8-build/verification-v12.json",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v30.md",
  "work/fieldshift-pitch-v8-build/.codex-finalizer-v12/FieldShift_NASA_Space_Apps_Pitch_v12.validation.json",
  "work/fieldshift-pitch-v8-build/finalization-result-v12.json",
  "work/fieldshift-pitch-v8-build/final-render-v12/slide-5.png",
  "work/fieldshift-pitch-v8-build/deck-v12-review/render-parity-v11-v12.json",
  "work/fieldshift-pitch-v8-build/deck-v12-review/slide-5-after.png",
  "work/fieldshift-pitch-v8-build/update_handoff_v30.mjs",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v30.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v30.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v30.mjs",
  "work/fieldshift-pitch-v8-build/update_handoff_v31.mjs",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v31.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v31.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v31.mjs",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v31.md",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v32.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v32.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v32.mjs",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v32.md",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v33.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v33.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v33.mjs",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v33.md",
  "work/fieldshift-pitch-v8-build/edit_deck_v13.mjs",
  "work/fieldshift-pitch-v8-build/finalize_deck_v13.mjs",
  "work/fieldshift-pitch-v8-build/verify_final_v13.mjs",
  "work/fieldshift-pitch-v8-build/verification-v13.json",
  "work/fieldshift-pitch-v8-build/finalization-result-v13.json",
  "work/fieldshift-pitch-v8-build/.codex-finalizer-v13/FieldShift_NASA_Space_Apps_Pitch_v13.validation.json",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v34.md",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v35.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v35.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v35.mjs",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v36.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v36.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v36.mjs",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v37.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v37.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v37.mjs",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v38.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v38.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v38.mjs",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v39.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v39.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v39.mjs",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v40.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v40.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v40.mjs",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v41.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v41.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v41.mjs",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v42.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v42.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v42.mjs",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v43.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v43.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v43.mjs",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v44.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v44.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v44.mjs",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v45.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v45.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v45.mjs",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v46.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v46.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v46.mjs",
  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v47.mjs",
  "work/fieldshift-pitch-v8-build/package_checkpoint_v47.mjs",
  "work/fieldshift-pitch-v8-build/verify_checkpoint_v47.mjs",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v47.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v46.md",
  "work/fieldshift-pitch-v8-build/capture_power_daily_units.mjs",
  "work/fieldshift-pitch-v8-build/power-daily-units-capture-2026-09-30.json",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v45.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v44.md",
  "work/fieldshift-pitch-v8-build/capture_power_monthly_demo.mjs",
  "work/fieldshift-pitch-v8-build/power-monthly-demo-capture-2026-09-30.json",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v43.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v42.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v41.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v40.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v39.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v38.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v37.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v36.md",
  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v35.md",
  "work/fieldshift-pitch-v8-build/deck-v13-review/edit-stage.json",
  "work/fieldshift-pitch-v8-build/deck-v13-review/slide-5-before.png",
  "work/fieldshift-pitch-v8-build/deck-v13-review/slide-5-before.layout.json",
  "work/fieldshift-pitch-v8-build/deck-v13-review/slide-5-after.layout.json",
  "work/fieldshift-pitch-v8-build/deck-v13-review/montage-before.webp",
  "work/fieldshift-pitch-v8-build/deck-v13-review/montage-after.webp",
  "work/fieldshift-pitch-v8-build/deck-v13-review/slide-hash-review.json",
  ...Array.from({ length: 8 }, (_, index) => `work/fieldshift-pitch-v8-build/final-render-v13/slide-${String(index + 1).padStart(2, "0")}.png`),
];
for (const name of required) if (!expected.has(name)) throw new Error(`Required checkpoint item is missing: ${name}`);
const forbidden = names.filter(name => /(^|\/)(?:\.env(?:\.|$)|node_modules|\.git)(?:\/|$)/i.test(name));
if (forbidden.length) throw new Error(`Excluded paths found: ${forbidden.join(", ")}`);
console.log(JSON.stringify({ zipPath, fileCount: names.length, byteCount: bytes.length, archiveSha256: digest(bytes), manifestFileHashesVerified: rows.length, requiredItemsVerified: required.length, forbiddenPaths: forbidden.length }, null, 2));
