import fs from "node:fs/promises";

const base = "C:/Users/Lenovo/Documents/Codex/2026-09-28/hullas-biza-jamoamiza-bilan-nasa-hacatonda/work/fieldshift-pitch-v8-build";
const pkgV29 = `${base}/package_checkpoint_v29.mjs`;
const pkgV30 = `${base}/package_checkpoint_v30.mjs`;
const verifyV29 = `${base}/verify_checkpoint_v29.mjs`;
const verifyV30 = `${base}/verify_checkpoint_v30.mjs`;
const replaceOnce = (source, before, after, label) => {
  const first = source.indexOf(before);
  if (first < 0 || source.indexOf(before, first + before.length) >= 0) throw new Error(`Expected one exact source fragment for ${label}.`);
  return source.slice(0, first) + after + source.slice(first + before.length);
};

let pkg = await fs.readFile(pkgV29, "utf8");
pkg = replaceOnce(pkg,
  "const zipPath = path.join(outputDir, \"FieldShift-checkpoint-2026-09-30-v29.zip\");",
  "const zipPath = path.join(outputDir, \"FieldShift-checkpoint-2026-09-30-v30.zip\");", "v30 archive path");
pkg = replaceOnce(pkg,
  "...[3, 4, 5, 6, 7, 8, 9, 10, 11].map(number => `FieldShift_NASA_Space_Apps_Pitch_v${number}.pptx`),",
  "...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(number => `FieldShift_NASA_Space_Apps_Pitch_v${number}.pptx`),", "v12 deck inclusion");
pkg = replaceOnce(pkg,
  '  "verify_deck_render_v11.mjs",\n  "update_rotation_scope_copy.mjs",',
  '  "verify_deck_render_v11.mjs",\n  "edit_deck_v12.mjs",\n  "verify_final_v12.mjs",\n  "render_deck_v12.mjs",\n  "verify_deck_render_v12.mjs",\n  "update_handoff_v30.mjs",\n  "prepare_checkpoint_v30.mjs",\n  "package_checkpoint_v30.mjs",\n  "verify_checkpoint_v30.mjs",\n  "update_rotation_scope_copy.mjs",', "v12 and v30 scripts");
pkg = replaceOnce(pkg,
  '  "2026-09-30-validation-v29.md",\n  "chart-1.xlsx",',
  '  "2026-09-30-validation-v29.md",\n  "2026-09-30-validation-v30.md",\n  "chart-1.xlsx",', "v30 validation receipt");
pkg = replaceOnce(pkg,
  '  "finalization-result-v11.json",\n  "final-render/final-text-notes.inspect.json",',
  '  "finalization-result-v11.json",\n  ".codex-finalizer-v12/FieldShift_NASA_Space_Apps_Pitch_v12.validation.json",\n  "finalization-result-v12.json",\n  "verification-v12.json",\n  "final-render/final-text-notes.inspect.json",', "v12 finalizer artifacts");
pkg = replaceOnce(pkg,
  '  ...Array.from({ length: 8 }, (_, index) => `final-render-v11/slide-${index + 1}.png`),\n  "deck-v11-review/slide-5-before.png",',
  '  ...Array.from({ length: 8 }, (_, index) => `final-render-v11/slide-${index + 1}.png`),\n  ...Array.from({ length: 8 }, (_, index) => `final-render-v12/slide-${index + 1}.png`),\n  "deck-v12-review/slide-5-before.png",\n  "deck-v12-review/slide-5-before.layout.json",\n  "deck-v12-review/slide-5-after.png",\n  "deck-v12-review/slide-5-after.layout.json",\n  "deck-v12-review/montage-before.webp",\n  "deck-v12-review/montage-after.webp",\n  "deck-v12-review/render-parity-v11-v12.json",\n  "deck-v11-review/slide-5-before.png",', "v12 render evidence");
pkg = replaceOnce(pkg, '"FieldShift portable checkpoint v29"', '"FieldShift portable checkpoint v30"', "manifest title");
pkg = replaceOnce(pkg,
  "pitch decks v3-v11; NASA HLS probes",
  "pitch decks v3-v12; NASA HLS probes", "deck range in manifest");
pkg = replaceOnce(pkg,
  "v11 deck source, note verification, finalization receipt, v10-v11 same-renderer slide comparison evidence, and all eight v11 slide renders; v15-v29 research and app receipts;",
  "v12 deck source, same-date ET0 note verification, finalization receipt, v11-v12 same-renderer slide comparison evidence, and all eight v12 slide renders; v15-v30 research and app receipts;", "manifest contents");
pkg = replaceOnce(pkg,
  'const deckPath = path.join(outputDir, "FieldShift_NASA_Space_Apps_Pitch_v11.pptx");',
  'const deckPath = path.join(outputDir, "FieldShift_NASA_Space_Apps_Pitch_v12.pptx");', "latest deck checksum");
pkg = replaceOnce(pkg, '`Pitch deck v11 SHA-256: ${deckSha256}`', '`Pitch deck v12 SHA-256: ${deckSha256}`', "latest deck manifest hash");
await fs.writeFile(pkgV30, pkg, "utf8");

let verifier = await fs.readFile(verifyV29, "utf8");
verifier = replaceOnce(verifier,
  'const zipPath = path.join(workspaceDir, "outputs/FieldShift-checkpoint-2026-09-30-v29.zip");',
  'const zipPath = path.join(workspaceDir, "outputs/FieldShift-checkpoint-2026-09-30-v30.zip");', "v30 verifier archive path");
verifier = replaceOnce(verifier,
  '  "outputs/FieldShift_NASA_Space_Apps_Pitch_v11.pptx",\n  "outputs/FieldShift_Judge_Brief_UZ_EN.md",',
  '  "outputs/FieldShift_NASA_Space_Apps_Pitch_v11.pptx",\n  "outputs/FieldShift_NASA_Space_Apps_Pitch_v12.pptx",\n  "outputs/FieldShift_Judge_Brief_UZ_EN.md",', "v12 deck required item");
verifier = replaceOnce(verifier,
  '  "work/fieldshift-pitch-v8-build/update_rotation_scope_copy.mjs",\n];',
  '  "work/fieldshift-pitch-v8-build/update_rotation_scope_copy.mjs",\n  "work/fieldshift-pitch-v8-build/edit_deck_v12.mjs",\n  "work/fieldshift-pitch-v8-build/verify_final_v12.mjs",\n  "work/fieldshift-pitch-v8-build/render_deck_v12.mjs",\n  "work/fieldshift-pitch-v8-build/verify_deck_render_v12.mjs",\n  "work/fieldshift-pitch-v8-build/verification-v12.json",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v30.md",\n  "work/fieldshift-pitch-v8-build/.codex-finalizer-v12/FieldShift_NASA_Space_Apps_Pitch_v12.validation.json",\n  "work/fieldshift-pitch-v8-build/finalization-result-v12.json",\n  "work/fieldshift-pitch-v8-build/final-render-v12/slide-5.png",\n  "work/fieldshift-pitch-v8-build/deck-v12-review/render-parity-v11-v12.json",\n  "work/fieldshift-pitch-v8-build/deck-v12-review/slide-5-after.png",\n  "work/fieldshift-pitch-v8-build/update_handoff_v30.mjs",\n  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v30.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v30.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v30.mjs",\n];', "v12 required artifacts");
await fs.writeFile(verifyV30, verifier, "utf8");
console.log(JSON.stringify({ packageScript: pkgV30, verifier: verifyV30, prepared: true }, null, 2));
