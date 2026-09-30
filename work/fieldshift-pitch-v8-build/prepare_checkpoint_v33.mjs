import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const base = path.dirname(fileURLToPath(import.meta.url));
const replaceOnce = (source, before, after, label) => {
  const first = source.indexOf(before);
  if (first < 0 || source.indexOf(before, first + before.length) >= 0) throw new Error(`Expected one exact source fragment for ${label}.`);
  return source.slice(0, first) + after + source.slice(first + before.length);
};

let pkg = await fs.readFile(path.join(base, "package_checkpoint_v32.mjs"), "utf8");
pkg = replaceOnce(pkg,
  'const zipPath = path.join(outputDir, "FieldShift-checkpoint-2026-09-30-v32.zip");',
  'const zipPath = path.join(outputDir, "FieldShift-checkpoint-2026-09-30-v33.zip");', "v33 archive path");
pkg = replaceOnce(pkg,
  '  "verify_checkpoint_v32.mjs",\n  "update_rotation_scope_copy.mjs",',
  '  "verify_checkpoint_v32.mjs",\n  "prepare_checkpoint_v33.mjs",\n  "package_checkpoint_v33.mjs",\n  "verify_checkpoint_v33.mjs",\n  "update_rotation_scope_copy.mjs",', "v33 reproducibility scripts");
pkg = replaceOnce(pkg,
  '  "2026-09-30-validation-v32.md",\n  "chart-1.xlsx",',
  '  "2026-09-30-validation-v32.md",\n  "2026-09-30-validation-v33.md",\n  "chart-1.xlsx",', "v33 validation receipt");
pkg = replaceOnce(pkg, '"FieldShift portable checkpoint v32"', '"FieldShift portable checkpoint v33"', "manifest title");
pkg = replaceOnce(pkg, "v15-v32 research and app receipts;", "v15-v33 research and app receipts;", "manifest latest receipt version");
pkg = replaceOnce(pkg,
  "The latest source edits are not present in the saved dist pending a successful production build.",
  "The minified production dist contains the audited cross-product rainfall caveat and the corrected advisor prompt; build receipt v33 records compiler, bundler, asset, and browser-access evidence.", "production build status");
pkg = replaceOnce(pkg,
  '  "Last saved production assets (older than the current source edits): index-5ddPQcKC.js, index-BuFdTJ83.css, map-vendor-SUIWnIc-.js, map-vendor-CIGW-MKW.css.",',
  '  "Current minified production assets: index-6ROTMeOQ.js (211,837 bytes), index-D3qofuTK.css (46,741 bytes), map-vendor-SUIWnIc-.js (297,428 bytes), map-vendor-CIGW-MKW.css (15,607 bytes).",', "v33 production assets");
pkg = replaceOnce(pkg,
  '["node_modules", ".git"].includes(entry.name)',
  '["node_modules", ".git", ".fieldshift-build-v33", ".fieldshift-build-v33-min"].includes(entry.name)', "exclude temporary build directories");
pkg = replaceOnce(pkg,
  'Refusing to replace a v32 checkpoint whose current archive does not match its sidecar.',
  'Refusing to replace a v33 checkpoint whose current archive does not match its sidecar.', "replace guard");
await fs.writeFile(path.join(base, "package_checkpoint_v33.mjs"), pkg, "utf8");

let verifier = await fs.readFile(path.join(base, "verify_checkpoint_v32.mjs"), "utf8");
verifier = replaceOnce(verifier,
  'const zipPath = path.join(workspaceDir, "outputs/FieldShift-checkpoint-2026-09-30-v32.zip");',
  'const zipPath = path.join(workspaceDir, "outputs/FieldShift-checkpoint-2026-09-30-v33.zip");', "v33 verifier archive path");
verifier = replaceOnce(verifier,
  '"outputs/fieldshift-react/dist/assets/index-5ddPQcKC.js",',
  '"outputs/fieldshift-react/dist/assets/index-6ROTMeOQ.js",\n  "outputs/fieldshift-react/dist/index.html",\n  "outputs/fieldshift-react/dist/assets/index-D3qofuTK.css",\n  "outputs/fieldshift-react/dist/assets/map-vendor-SUIWnIc-.js",\n  "outputs/fieldshift-react/dist/assets/map-vendor-CIGW-MKW.css",', "v33 production artifacts");
verifier = replaceOnce(verifier,
  '  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v32.md",\n];',
  '  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v32.md",\n  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v33.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v33.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v33.mjs",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v33.md",\n];', "v33 required artifacts");
await fs.writeFile(path.join(base, "verify_checkpoint_v33.mjs"), verifier, "utf8");

console.log(JSON.stringify({
  packageScript: path.join(base, "package_checkpoint_v33.mjs"),
  verifier: path.join(base, "verify_checkpoint_v33.mjs"),
  prepared: true,
}, null, 2));
