import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const base = path.dirname(fileURLToPath(import.meta.url))
const once = (source, before, after, label) => {
  const at = source.indexOf(before)
  if (at < 0 || source.indexOf(before, at + before.length) >= 0) throw new Error(`Expected one exact source fragment for ${label}.`)
  return source.slice(0, at) + after + source.slice(at + before.length)
}

let packager = await fs.readFile(path.join(base, 'package_checkpoint_v47.mjs'), 'utf8')
packager = once(packager, 'FieldShift-checkpoint-2026-09-30-v47.zip', 'FieldShift-checkpoint-2026-09-30-v48.zip', 'archive path')
packager = once(packager,
  '  "verify_checkpoint_v47.mjs",\n  "update_rotation_scope_copy.mjs",',
  '  "verify_checkpoint_v47.mjs",\n  "prepare_checkpoint_v48.mjs",\n  "package_checkpoint_v48.mjs",\n  "verify_checkpoint_v48.mjs",\n  "update_rotation_scope_copy.mjs",', 'v48 checkpoint scripts')
packager = once(packager,
  '  "2026-09-30-validation-v47.md",\n  "chart-1.xlsx",',
  '  "2026-09-30-validation-v47.md",\n  "2026-09-30-validation-v48.md",\n  "chart-1.xlsx",', 'v48 validation receipt')
packager = once(packager, 'FieldShift portable checkpoint v47', 'FieldShift portable checkpoint v48', 'manifest title')
packager = once(packager, 'v15-v47 research, app, event-readiness, and pitch receipts;', 'v15-v48 research, app, event-readiness, and pitch receipts;', 'manifest receipt range')
packager = once(packager,
  'NASA Space Apps 2026 dates, challenge identity, and pre-event solution-development gate documented pending Local Lead confirmation;',
  'NASA Space Apps 2026 dates, challenge identity, and pre-event solution-development gate documented pending Local Lead confirmation; team-facing pre-event preparation checklist with event-rule confirmation, hackathon evidence log, and feedback capture;', 'team preparation checklist')
packager = once(packager, 'Refusing to replace a v47 checkpoint', 'Refusing to replace a v48 checkpoint', 'replacement guard')
await fs.writeFile(path.join(base, 'package_checkpoint_v48.mjs'), packager, 'utf8')

let verifier = await fs.readFile(path.join(base, 'verify_checkpoint_v47.mjs'), 'utf8')
verifier = once(verifier, 'FieldShift-checkpoint-2026-09-30-v47.zip', 'FieldShift-checkpoint-2026-09-30-v48.zip', 'verifier archive path')
verifier = once(verifier,
  '  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v47.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v47.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v47.mjs",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v47.md",',
  '  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v47.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v47.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v47.mjs",\n  "work/fieldshift-pitch-v8-build/prepare_checkpoint_v48.mjs",\n  "work/fieldshift-pitch-v8-build/package_checkpoint_v48.mjs",\n  "work/fieldshift-pitch-v8-build/verify_checkpoint_v48.mjs",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v48.md",\n  "work/fieldshift-pitch-v8-build/2026-09-30-validation-v47.md",\n  "outputs/fieldshift-react/SPACEAPPS_2026_PREP_CHECKLIST.md",', 'v48 required readiness artifact')
await fs.writeFile(path.join(base, 'verify_checkpoint_v48.mjs'), verifier, 'utf8')
console.log(JSON.stringify({ packageScript: path.join(base, 'package_checkpoint_v48.mjs'), verifier: path.join(base, 'verify_checkpoint_v48.mjs'), prepared: true }, null, 2))
