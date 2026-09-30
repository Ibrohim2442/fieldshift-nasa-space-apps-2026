import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const base = path.dirname(fileURLToPath(import.meta.url))
const once = (source, before, after, label) => {
  const at = source.indexOf(before)
  if (at < 0 || source.indexOf(before, at + before.length) >= 0) throw new Error(`Expected one exact source fragment for ${label}.`)
  return source.slice(0, at) + after + source.slice(at + before.length)
}

let packager = await fs.readFile(path.join(base, 'package_checkpoint_v44.mjs'), 'utf8')
packager = once(packager, 'FieldShift-checkpoint-2026-09-30-v44.zip', 'FieldShift-checkpoint-2026-09-30-v45.zip', 'archive path')
packager = once(packager,
  '  "verify_checkpoint_v44.mjs",\n  "update_rotation_scope_copy.mjs",',
  '  "verify_checkpoint_v44.mjs",\n  "prepare_checkpoint_v45.mjs",\n  "package_checkpoint_v45.mjs",\n  "verify_checkpoint_v45.mjs",\n  "update_rotation_scope_copy.mjs",', 'v45 checkpoint scripts')
packager = once(packager,
  '  "2026-09-30-validation-v44.md",\n  "chart-1.xlsx",',
  '  "2026-09-30-validation-v44.md",\n  "2026-09-30-validation-v45.md",\n  "chart-1.xlsx",', 'v45 validation receipt')
packager = once(packager, 'FieldShift portable checkpoint v44', 'FieldShift portable checkpoint v45', 'manifest title')
packager = once(packager, 'v15-v44 research, app, and pitch receipts;', 'v15-v45 research, app, and pitch receipts;', 'manifest receipt range')
packager = once(packager,
  'NASA GMAO-grounded GWETROOT relative-saturation interpretation with valid/expected-day reporting and an 80% monthly coverage guard;',
  'NASA GMAO-grounded GWETROOT relative-saturation interpretation with valid/expected-day reporting and an 80% monthly coverage guard shared by recent mean and matched climatology;', 'GWETROOT evidence')
packager = once(packager,
  'Current minified production assets: index-Bt2D8EEr.js (216,702 bytes)',
  'Current minified production assets: index-DAUg_Hdq.js (217,113 bytes)', 'current production asset')
packager = once(packager, 'Refusing to replace a v44 checkpoint', 'Refusing to replace a v45 checkpoint', 'replacement guard')
await fs.writeFile(path.join(base, 'package_checkpoint_v45.mjs'), packager, 'utf8')

let verifier = await fs.readFile(path.join(base, 'verify_checkpoint_v44.mjs'), 'utf8')
verifier = once(verifier, 'FieldShift-checkpoint-2026-09-30-v44.zip', 'FieldShift-checkpoint-2026-09-30-v45.zip', 'verifier archive path')
verifier = once(verifier, 'outputs/fieldshift-react/dist/assets/index-Bt2D8EEr.js', 'outputs/fieldshift-react/dist/assets/index-DAUg_Hdq.js', 'production bundle requirement')
verifier = once(verifier,
  '  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v44.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v44.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v44.mjs",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v44.md",',
  '  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v44.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v44.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v44.mjs",\n  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v45.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v45.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v45.mjs",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v45.md",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v44.md",', 'v45 required source evidence')
await fs.writeFile(path.join(base, 'verify_checkpoint_v45.mjs'), verifier, 'utf8')
console.log(JSON.stringify({ packageScript: path.join(base, 'package_checkpoint_v45.mjs'), verifier: path.join(base, 'verify_checkpoint_v45.mjs'), prepared: true }, null, 2))
