import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const base = path.dirname(fileURLToPath(import.meta.url));
const once = (source, before, after, label) => {
  const at = source.indexOf(before);
  if (at < 0 || source.indexOf(before, at + before.length) >= 0) throw new Error(`Expected one exact source fragment for ${label}.`);
  return source.slice(0, at) + after + source.slice(at + before.length);
};

let packager = await fs.readFile(path.join(base, "package_checkpoint_v39.mjs"), "utf8");
packager = once(packager, 'FieldShift-checkpoint-2026-09-30-v39.zip', 'FieldShift-checkpoint-2026-09-30-v40.zip', "archive path");
packager = once(packager,
  '  "verify_checkpoint_v39.mjs",\n  "update_rotation_scope_copy.mjs",',
  '  "verify_checkpoint_v39.mjs",\n  "prepare_checkpoint_v40.mjs",\n  "package_checkpoint_v40.mjs",\n  "verify_checkpoint_v40.mjs",\n  "update_rotation_scope_copy.mjs",', "v40 reproducibility scripts");
packager = once(packager,
  '  "2026-09-30-validation-v39.md",\n  "chart-1.xlsx",',
  '  "2026-09-30-validation-v39.md",\n  "2026-09-30-validation-v40.md",\n  "chart-1.xlsx",', "validation receipt");
packager = once(packager, 'FieldShift portable checkpoint v39', 'FieldShift portable checkpoint v40', "manifest title");
packager = once(packager, 'v15-v39 research, app, and pitch receipts;', 'v15-v40 research, app, and pitch receipts;', "latest receipt range");
packager = once(packager, 'Refusing to replace a v39 checkpoint', 'Refusing to replace a v40 checkpoint', "replacement guard");
await fs.writeFile(path.join(base, "package_checkpoint_v40.mjs"), packager, "utf8");

let verifier = await fs.readFile(path.join(base, "verify_checkpoint_v39.mjs"), "utf8");
verifier = once(verifier, 'FieldShift-checkpoint-2026-09-30-v39.zip', 'FieldShift-checkpoint-2026-09-30-v40.zip', "verifier archive path");
verifier = once(verifier,
  '  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v39.md",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v38.md",',
  '  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v40.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v40.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v40.mjs",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v40.md",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v39.md",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v38.md",', "required v40 artifacts");
await fs.writeFile(path.join(base, "verify_checkpoint_v40.mjs"), verifier, "utf8");
console.log(JSON.stringify({ packageScript: path.join(base, "package_checkpoint_v40.mjs"), verifier: path.join(base, "verify_checkpoint_v40.mjs"), prepared: true }, null, 2));
