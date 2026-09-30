import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const base = path.dirname(fileURLToPath(import.meta.url));
const replaceOnce = (source, before, after, label) => {
  const first = source.indexOf(before);
  if (first < 0 || source.indexOf(before, first + before.length) >= 0) throw new Error(`Expected one exact source fragment for ${label}.`);
  return source.slice(0, first) + after + source.slice(first + before.length);
};

let pkg = await fs.readFile(path.join(base, "package_checkpoint_v33.mjs"), "utf8");
pkg = replaceOnce(pkg,
  'const zipPath = path.join(outputDir, "FieldShift-checkpoint-2026-09-30-v33.zip");',
  'const zipPath = path.join(outputDir, "FieldShift-checkpoint-2026-09-30-v34.zip");', "v34 archive path");
pkg = replaceOnce(pkg,
  '  "verify_checkpoint_v33.mjs",\n  "update_rotation_scope_copy.mjs",',
  '  "verify_checkpoint_v33.mjs",\n  "prepare_checkpoint_v34.mjs",\n  "package_checkpoint_v34.mjs",\n  "verify_checkpoint_v34.mjs",\n  "update_rotation_scope_copy.mjs",', "v34 reproducibility scripts");
pkg = replaceOnce(pkg,
  '  "2026-09-30-validation-v33.md",\n  "chart-1.xlsx",',
  '  "2026-09-30-validation-v33.md",\n  "2026-09-30-validation-v34.md",\n  "chart-1.xlsx",', "v34 validation receipt");
pkg = replaceOnce(pkg,
  '[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(number => `FieldShift_NASA_Space_Apps_Pitch_v${number}.pptx`)',
  '[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(number => `FieldShift_NASA_Space_Apps_Pitch_v${number}.pptx`)', "v13 deck inclusion");
pkg = replaceOnce(pkg,
  '  "verify_deck_render_v12.mjs",\n  "update_handoff_v30.mjs",',
  '  "verify_deck_render_v12.mjs",\n  "edit_deck_v13.mjs",\n  "finalize_deck_v13.mjs",\n  "verify_final_v13.mjs",\n  "update_handoff_v30.mjs",', "v13 deck source scripts");
pkg = replaceOnce(pkg,
  '  "verification-v12.json",\n  "final-render/final-text-notes.inspect.json",',
  '  "verification-v12.json",\n  "finalization-result-v13.json",\n  "verification-v13.json",\n  ".codex-finalizer-v13/FieldShift_NASA_Space_Apps_Pitch_v13.validation.json",\n  "final-render/final-text-notes.inspect.json",', "v13 finalizer evidence");
pkg = replaceOnce(pkg,
  '  ...Array.from({ length: 8 }, (_, index) => `final-render-v12/slide-${index + 1}.png`),\n  "deck-v12-review/slide-5-before.png",',
  '  ...Array.from({ length: 8 }, (_, index) => `final-render-v12/slide-${index + 1}.png`),\n  ...Array.from({ length: 8 }, (_, index) => `final-render-v13/slide-${String(index + 1).padStart(2, "0")}.png`),\n  "deck-v13-review/edit-stage.json",\n  "deck-v13-review/slide-5-before.png",\n  "deck-v13-review/slide-5-before.layout.json",\n  "deck-v13-review/slide-5-after.layout.json",\n  "deck-v13-review/montage-before.webp",\n  "deck-v13-review/montage-after.webp",\n  "deck-v13-review/slide-hash-review.json",\n  "deck-v12-review/slide-5-before.png",', "v13 render and review evidence");
pkg = replaceOnce(pkg,
  'const deckPath = path.join(outputDir, "FieldShift_NASA_Space_Apps_Pitch_v12.pptx");',
  'const deckPath = path.join(outputDir, "FieldShift_NASA_Space_Apps_Pitch_v13.pptx");', "current pitch hash");
pkg = replaceOnce(pkg, '"FieldShift portable checkpoint v33"', '"FieldShift portable checkpoint v34"', "manifest title");
pkg = replaceOnce(pkg, "pitch decks v3-v12;", "pitch decks v3-v13;", "deck version range");
pkg = replaceOnce(pkg,
  "v12 deck source, same-date ET0 note verification, finalization receipt, v11-v12 same-renderer slide comparison evidence, and all eight v12 slide renders; v15-v33 research and app receipts;",
  "v12-v13 deck sources, same-date ET0 and MERRA-2 / IMERG note verification, finalization receipts, v11-v12 and v12-v13 same-renderer slide comparison evidence, and all v12-v13 slide renders; v15-v34 research, app, and pitch receipts;", "v34 manifest scope");
pkg = replaceOnce(pkg,
  'Refusing to replace a v33 checkpoint whose current archive does not match its sidecar.',
  'Refusing to replace a v34 checkpoint whose current archive does not match its sidecar.', "replace guard");
await fs.writeFile(path.join(base, "package_checkpoint_v34.mjs"), pkg, "utf8");

let verifier = await fs.readFile(path.join(base, "verify_checkpoint_v33.mjs"), "utf8");
verifier = replaceOnce(verifier,
  'const zipPath = path.join(workspaceDir, "outputs/FieldShift-checkpoint-2026-09-30-v33.zip");',
  'const zipPath = path.join(workspaceDir, "outputs/FieldShift-checkpoint-2026-09-30-v34.zip");', "v34 verifier archive path");
verifier = replaceOnce(verifier,
  '  "outputs/FieldShift_NASA_Space_Apps_Pitch_v12.pptx",',
  '  "outputs/FieldShift_NASA_Space_Apps_Pitch_v12.pptx",\n  "outputs/FieldShift_NASA_Space_Apps_Pitch_v13.pptx",', "v13 required deck");
verifier = replaceOnce(verifier,
  '  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v33.md",\n];',
  '  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v33.md",\n  "work/fieldshift-pitch-v8-build/edit_deck_v13.mjs",\n  "work/fieldshift-pitch-v8-build/finalize_deck_v13.mjs",\n  "work/fieldshift-pitch-v8-build/verify_final_v13.mjs",\n  "work/fieldshift-pitch-v8-build/verification-v13.json",\n  "work/fieldshift-pitch-v8-build/finalization-result-v13.json",\n  "work/fieldshift-pitch-v8-build/.codex-finalizer-v13/FieldShift_NASA_Space_Apps_Pitch_v13.validation.json",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v34.md",\n  "work/fieldshift-pitch-v8-build/deck-v13-review/edit-stage.json",\n  "work/fieldshift-pitch-v8-build/deck-v13-review/slide-5-before.png",\n  "work/fieldshift-pitch-v8-build/deck-v13-review/slide-5-before.layout.json",\n  "work/fieldshift-pitch-v8-build/deck-v13-review/slide-5-after.layout.json",\n  "work/fieldshift-pitch-v8-build/deck-v13-review/montage-before.webp",\n  "work/fieldshift-pitch-v8-build/deck-v13-review/montage-after.webp",\n  "work/fieldshift-pitch-v8-build/deck-v13-review/slide-hash-review.json",\n  ...Array.from({ length: 8 }, (_, index) => `work/fieldshift-pitch-v8-build/final-render-v13/slide-${String(index + 1).padStart(2, "0")}.png`),\n];', "v34 required deck validation artifacts");
await fs.writeFile(path.join(base, "verify_checkpoint_v34.mjs"), verifier, "utf8");

console.log(JSON.stringify({
  packageScript: path.join(base, "package_checkpoint_v34.mjs"),
  verifier: path.join(base, "verify_checkpoint_v34.mjs"),
  prepared: true,
}, null, 2));
