import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const base = path.dirname(fileURLToPath(import.meta.url))
const once = (source, before, after, label) => {
  const at = source.indexOf(before)
  if (at < 0 || source.indexOf(before, at + before.length) >= 0) throw new Error(`Expected one exact source fragment for ${label}.`)
  return source.slice(0, at) + after + source.slice(at + before.length)
}

let packager = await fs.readFile(path.join(base, 'package_checkpoint_v42.mjs'), 'utf8')
packager = once(packager, 'FieldShift-checkpoint-2026-09-30-v42.zip', 'FieldShift-checkpoint-2026-09-30-v43.zip', 'archive path')
packager = once(packager,
  '  "verify_checkpoint_v42.mjs",\n  "update_rotation_scope_copy.mjs",',
  '  "verify_checkpoint_v42.mjs",\n  "prepare_checkpoint_v43.mjs",\n  "package_checkpoint_v43.mjs",\n  "verify_checkpoint_v43.mjs",\n  "update_rotation_scope_copy.mjs",', 'v43 checkpoint scripts')
packager = once(packager,
  '  "2026-09-30-validation-v42.md",\n  "chart-1.xlsx",',
  '  "2026-09-30-validation-v42.md",\n  "2026-09-30-validation-v43.md",\n  "chart-1.xlsx",', 'v43 validation receipt')
packager = once(packager,
  '  "README.md",\n  "edit_deck_v8.mjs",',
  '  "README.md",\n  "capture_power_monthly_demo.mjs",\n  "power-monthly-demo-capture-2026-09-30.json",\n  "edit_deck_v8.mjs",', 'NASA POWER response evidence files')
packager = once(packager, 'FieldShift portable checkpoint v42', 'FieldShift portable checkpoint v43', 'manifest title')
packager = once(packager, 'v15-v42 research, app, and pitch receipts;', 'v15-v43 research, app, and pitch receipts;', 'manifest receipt range')
packager = once(packager,
  'NASA POWER fallback: verified chart-workbook values for 2001-2025 at display precision; available only at the exact demo pin and labeled as a 29 September 2026 snapshot. It is not current weather and is not used for other locations or rotation inputs.',
  'NASA POWER fallback: exact-pin 2001-2025 values rechecked at display precision against the direct NASA response captured 30 September 2026; the raw 325-period response (12 monthly plus annual period 13) and capture script are included. It is not current weather and is not used for other locations or rotation inputs.', 'POWER source provenance')
packager = once(packager,
  'Most recent local API recheck on 30 September: HLS sample and POWER history proxy returned HTTP 502; this only means these preview routes did not deliver a fresh response.',
  'Direct Node fetch to the NASA POWER monthly endpoint returned HTTP 200 on 30 September; the prior local API 502 record describes only that earlier preview run and is not evidence of a NASA outage.', 'NASA POWER runtime note')
packager = once(packager, 'Current minified production assets: index-6ROTMeOQ.js (211,837 bytes)', 'Current minified production assets: index-Bq7HypNf.js (214,777 bytes)', 'current production asset')
packager = once(packager, 'Pitch deck v12 SHA-256:', 'Pitch deck v13 SHA-256:', 'pitch manifest version')
packager = once(packager, 'Refusing to replace a v42 checkpoint', 'Refusing to replace a v43 checkpoint', 'replacement guard')
await fs.writeFile(path.join(base, 'package_checkpoint_v43.mjs'), packager, 'utf8')

let verifier = await fs.readFile(path.join(base, 'verify_checkpoint_v42.mjs'), 'utf8')
verifier = once(verifier, 'FieldShift-checkpoint-2026-09-30-v42.zip', 'FieldShift-checkpoint-2026-09-30-v43.zip', 'verifier archive path')
verifier = once(verifier, 'outputs/fieldshift-react/dist/assets/index-DaFnBV70.js', 'outputs/fieldshift-react/dist/assets/index-Bq7HypNf.js', 'production bundle requirement')
verifier = once(verifier,
  '  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v42.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v42.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v42.mjs",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v42.md",',
  '  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v42.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v42.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v42.mjs",\n  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v43.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v43.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v43.mjs",\n  "work/fieldshift-pitch-v8-build/capture_power_monthly_demo.mjs",\n  "work/fieldshift-pitch-v8-build/power-monthly-demo-capture-2026-09-30.json",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v43.md",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v42.md",', 'v43 required source evidence')
await fs.writeFile(path.join(base, 'verify_checkpoint_v43.mjs'), verifier, 'utf8')
console.log(JSON.stringify({ packageScript: path.join(base, 'package_checkpoint_v43.mjs'), verifier: path.join(base, 'verify_checkpoint_v43.mjs'), prepared: true }, null, 2))
