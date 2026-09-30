import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const base = path.dirname(fileURLToPath(import.meta.url));
const replaceOnce = (source, before, after, label) => {
  const first = source.indexOf(before);
  if (first < 0 || source.indexOf(before, first + before.length) >= 0) throw new Error(`Expected one exact source fragment for ${label}.`);
  return source.slice(0, first) + after + source.slice(first + before.length);
};

let pkg = await fs.readFile(path.join(base, "package_checkpoint_v34.mjs"), "utf8");
pkg = replaceOnce(pkg,
  'const zipPath = path.join(outputDir, "FieldShift-checkpoint-2026-09-30-v34.zip");',
  'const zipPath = path.join(outputDir, "FieldShift-checkpoint-2026-09-30-v35.zip");', "v35 archive path");
pkg = replaceOnce(pkg,
  '  "verify_checkpoint_v34.mjs",\n  "update_rotation_scope_copy.mjs",',
  '  "verify_checkpoint_v34.mjs",\n  "prepare_checkpoint_v35.mjs",\n  "package_checkpoint_v35.mjs",\n  "verify_checkpoint_v35.mjs",\n  "update_rotation_scope_copy.mjs",', "v35 reproducibility scripts");
pkg = replaceOnce(pkg,
  '  "2026-09-30-validation-v34.md",\n  "chart-1.xlsx",',
  '  "2026-09-30-validation-v34.md",\n  "2026-09-30-validation-v35.md",\n  "chart-1.xlsx",', "v35 validation receipt");
pkg = replaceOnce(pkg, '"FieldShift portable checkpoint v34"', '"FieldShift portable checkpoint v35"', "manifest title");
pkg = replaceOnce(pkg, "v15-v34 research, app, and pitch receipts;", "v15-v35 research, app, and pitch receipts;", "manifest latest receipt version");
pkg = replaceOnce(pkg,
  'Refusing to replace a v34 checkpoint whose current archive does not match its sidecar.',
  'Refusing to replace a v35 checkpoint whose current archive does not match its sidecar.', "replace guard");
await fs.writeFile(path.join(base, "package_checkpoint_v35.mjs"), pkg, "utf8");

let verifier = await fs.readFile(path.join(base, "verify_checkpoint_v34.mjs"), "utf8");
verifier = replaceOnce(verifier,
  'const zipPath = path.join(workspaceDir, "outputs/FieldShift-checkpoint-2026-09-30-v34.zip");',
  'const zipPath = path.join(workspaceDir, "outputs/FieldShift-checkpoint-2026-09-30-v35.zip");', "v35 verifier archive path");
verifier = replaceOnce(verifier,
  '  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v34.md",\n  "work/fieldshift-pitch-v8-build/deck-v13-review/edit-stage.json",',
  '  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v34.md",\n  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v35.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v35.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v35.mjs",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v35.md",\n  "work/fieldshift-pitch-v8-build/deck-v13-review/edit-stage.json",', "v35 required receipt and scripts");
await fs.writeFile(path.join(base, "verify_checkpoint_v35.mjs"), verifier, "utf8");

console.log(JSON.stringify({
  packageScript: path.join(base, "package_checkpoint_v35.mjs"),
  verifier: path.join(base, "verify_checkpoint_v35.mjs"),
  prepared: true,
}, null, 2));
