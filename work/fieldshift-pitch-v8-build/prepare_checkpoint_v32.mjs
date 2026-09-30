import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const base = path.dirname(fileURLToPath(import.meta.url));
const replaceOnce = (source, before, after, label) => {
  const first = source.indexOf(before);
  if (first < 0 || source.indexOf(before, first + before.length) >= 0) throw new Error(`Expected one exact source fragment for ${label}.`);
  return source.slice(0, first) + after + source.slice(first + before.length);
};

let pkg = await fs.readFile(path.join(base, "package_checkpoint_v31.mjs"), "utf8");
pkg = replaceOnce(pkg,
  'const zipPath = path.join(outputDir, "FieldShift-checkpoint-2026-09-30-v31.zip");',
  'const zipPath = path.join(outputDir, "FieldShift-checkpoint-2026-09-30-v32.zip");', "v32 archive path");
pkg = replaceOnce(pkg,
  '  "verify_checkpoint_v31.mjs",\n  "update_rotation_scope_copy.mjs",',
  '  "verify_checkpoint_v31.mjs",\n  "prepare_checkpoint_v32.mjs",\n  "package_checkpoint_v32.mjs",\n  "verify_checkpoint_v32.mjs",\n  "update_rotation_scope_copy.mjs",', "v32 reproducibility scripts");
pkg = replaceOnce(pkg,
  '  "2026-09-30-validation-v31.md",\n  "chart-1.xlsx",',
  '  "2026-09-30-validation-v31.md",\n  "2026-09-30-validation-v32.md",\n  "chart-1.xlsx",', "v32 validation receipt");
pkg = replaceOnce(pkg, '"FieldShift portable checkpoint v31"', '"FieldShift portable checkpoint v32"', "manifest title");
pkg = replaceOnce(pkg, "v15-v31 research and app receipts;", "v15-v32 research and app receipts;", "manifest latest receipt version");
pkg = replaceOnce(pkg,
  "production dist with an Uzbekistan rotation-library scope disclosure;", "last saved production dist; explicit NASA POWER 2001-2020 climatology provenance and recent GPM IMERG versus MERRA-2 cross-product rainfall context;", "v32 manifest contents start");
pkg = replaceOnce(pkg,
  "v15-v32 research and app receipts; source chart workbooks.",
  "v15-v32 research and app receipts; source chart workbooks. The latest source edits are not present in the saved dist pending a successful production build.", "v32 manifest contents end");
pkg = replaceOnce(pkg,
  '  "Latest frontend assets: index-5ddPQcKC.js, index-BuFdTJ83.css, map-vendor-SUIWnIc-.js, map-vendor-CIGW-MKW.css.",',
  '  "Last saved production assets (older than the current source edits): index-5ddPQcKC.js, index-BuFdTJ83.css, map-vendor-SUIWnIc-.js, map-vendor-CIGW-MKW.css.",', "saved asset status");
pkg = replaceOnce(pkg,
  'Refusing to replace a v30 checkpoint whose current archive does not match its sidecar.',
  'Refusing to replace a v32 checkpoint whose current archive does not match its sidecar.', "replace guard");
await fs.writeFile(path.join(base, "package_checkpoint_v32.mjs"), pkg, "utf8");

let verifier = await fs.readFile(path.join(base, "verify_checkpoint_v31.mjs"), "utf8");
verifier = replaceOnce(verifier,
  'const zipPath = path.join(workspaceDir, "outputs/FieldShift-checkpoint-2026-09-30-v31.zip");',
  'const zipPath = path.join(workspaceDir, "outputs/FieldShift-checkpoint-2026-09-30-v32.zip");', "v32 verifier archive path");
verifier = replaceOnce(verifier,
  '  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v31.md",\n];',
  '  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v31.md",\n  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v32.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v32.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v32.mjs",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v32.md",\n];', "v32 required artifacts");
await fs.writeFile(path.join(base, "verify_checkpoint_v32.mjs"), verifier, "utf8");

console.log(JSON.stringify({
  packageScript: path.join(base, "package_checkpoint_v32.mjs"),
  verifier: path.join(base, "verify_checkpoint_v32.mjs"),
  prepared: true,
}, null, 2));
