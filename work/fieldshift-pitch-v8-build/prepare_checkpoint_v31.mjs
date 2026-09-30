import fs from "node:fs/promises";

const base = "C:/Users/Lenovo/Documents/Codex/2026-09-28/hullas-biza-jamoamiza-bilan-nasa-hacatonda/work/fieldshift-pitch-v8-build";
const replaceOnce = (source, before, after, label) => {
  const first = source.indexOf(before);
  if (first < 0 || source.indexOf(before, first + before.length) >= 0) throw new Error(`Expected one exact source fragment for ${label}.`);
  return source.slice(0, first) + after + source.slice(first + before.length);
};

let pkg = await fs.readFile(`${base}/package_checkpoint_v30.mjs`, "utf8");
pkg = replaceOnce(pkg,
  'const zipPath = path.join(outputDir, "FieldShift-checkpoint-2026-09-30-v30.zip");',
  'const zipPath = path.join(outputDir, "FieldShift-checkpoint-2026-09-30-v31.zip");', "v31 archive path");
pkg = replaceOnce(pkg,
  '  "verify_checkpoint_v30.mjs",\n  "update_rotation_scope_copy.mjs",',
  '  "verify_checkpoint_v30.mjs",\n  "update_handoff_v31.mjs",\n  "prepare_checkpoint_v31.mjs",\n  "package_checkpoint_v31.mjs",\n  "verify_checkpoint_v31.mjs",\n  "update_rotation_scope_copy.mjs",', "v31 reproducibility scripts");
pkg = replaceOnce(pkg,
  '  "2026-09-30-validation-v30.md",\n  "chart-1.xlsx",',
  '  "2026-09-30-validation-v30.md",\n  "2026-09-30-validation-v31.md",\n  "chart-1.xlsx",', "v31 validation receipt");
pkg = replaceOnce(pkg, '"FieldShift portable checkpoint v30"', '"FieldShift portable checkpoint v31"', "manifest title");
pkg = replaceOnce(pkg, "v15-v30 research and app receipts;", "v15-v31 research and app receipts;", "manifest latest receipt version");
await fs.writeFile(`${base}/package_checkpoint_v31.mjs`, pkg, "utf8");

let verifier = await fs.readFile(`${base}/verify_checkpoint_v30.mjs`, "utf8");
verifier = replaceOnce(verifier,
  'const zipPath = path.join(workspaceDir, "outputs/FieldShift-checkpoint-2026-09-30-v30.zip");',
  'const zipPath = path.join(workspaceDir, "outputs/FieldShift-checkpoint-2026-09-30-v31.zip");', "v31 verifier archive path");
verifier = replaceOnce(verifier,
  '  "work/fieldshift-pitch-v8-build/verify_checkpoint_v30.mjs",\n];',
  '  "work/fieldshift-pitch-v8-build/verify_checkpoint_v30.mjs",\n  "work/fieldshift-pitch-v8-build/update_handoff_v31.mjs",\n  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v31.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v31.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v31.mjs",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v31.md",\n];', "v31 required artifacts");
await fs.writeFile(`${base}/verify_checkpoint_v31.mjs`, verifier, "utf8");
console.log(JSON.stringify({ packageScript: `${base}/package_checkpoint_v31.mjs`, verifier: `${base}/verify_checkpoint_v31.mjs`, prepared: true }, null, 2));
