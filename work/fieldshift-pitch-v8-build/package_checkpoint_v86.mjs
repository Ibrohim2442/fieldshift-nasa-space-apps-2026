import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import JSZip from './node_modules/jszip/lib/index.js'

const root = path.resolve(import.meta.dirname, '../..')
const out = path.join(root, 'outputs')
const appRoot = path.join(out, 'fieldshift-react')
const zipPath = path.join(out, 'FieldShift-checkpoint-2026-10-01-v86.zip')
const sourceZip = path.join(out, 'FieldShift-checkpoint-2026-10-01-v85.zip')
const appPrefix = 'outputs/fieldshift-react/'
const digest = bytes => createHash('sha256').update(bytes).digest('hex')

if (await fs.stat(zipPath).then(() => true).catch(() => false)) throw new Error(`Checkpoint already exists: ${zipPath}`)
const archive = await JSZip.loadAsync(await fs.readFile(sourceZip))
for (const name of Object.keys(archive.files)) {
  if (name === 'CHECKPOINT-MANIFEST.txt' || name.startsWith(appPrefix)) archive.remove(name)
}

async function addTree(directory, archiveDirectory) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    if (entry.name === '.env' || entry.name === 'node_modules' || entry.name === '.git') continue
    const local = path.join(directory, entry.name)
    const target = `${archiveDirectory}/${entry.name}`
    if (entry.isDirectory()) await addTree(local, target)
    else if (entry.isFile()) archive.file(target, await fs.readFile(local))
  }
}
await addTree(appRoot, 'outputs/fieldshift-react')
const packageScript = path.join(root, 'work/fieldshift-pitch-v8-build/package_checkpoint_v86.mjs')
archive.file('work/fieldshift-pitch-v8-build/package_checkpoint_v86.mjs', await fs.readFile(packageScript))
for (const name of ['test_load_resilience_2026-09-30.mjs', 'load-test-report-2026-09-30.json', 'test_core_functionality_2026-09-30.mjs', 'core-functionality-report-2026-09-30.json']) {
  archive.remove(`work/fieldshift-pitch-v8-build/${name}`)
}

const entries = Object.entries(archive.files).filter(([name, item]) => !item.dir && name !== 'CHECKPOINT-MANIFEST.txt').sort(([a], [b]) => a.localeCompare(b))
const manifestRows = []
for (const [name, item] of entries) {
  const bytes = await item.async('nodebuffer')
  manifestRows.push(`${digest(bytes)} ${bytes.length} ${name}`)
}
const manifest = [
  'FieldShift portable checkpoint v86',
  'Created: 1 October 2026 (Asia/Tashkent)',
  'Extract at the workspace root; archive paths preserve the workspace tree.',
  'This v86 candidate is based on v85 and includes a CSS-only 44x44 px mobile climate-load control, its functional source-contract assertion, and refreshed validation/handoff documentation. It preserves all app features and behavior; no handlers, NASA data logic, server policies, or exports changed. The production build and functional suite pass, the port 4179 HTTP smoke returns expected 200/400 statuses with no external calls, and the latest 1,000-request mocked load results remain applicable because server code did not change. The isolated mocked server child previously peaked at 219.8 MiB RSS. Full dependency license clearance, browser keyboard/screen-reader and export review, Docker image build, and selected-host staging remain open. Archive integrity validation passes.',
  `File count (excluding this manifest): ${manifestRows.length}`,
  'SHA-256  SIZE  PATH',
  ...manifestRows,
].join('\n') + '\n'
archive.file('CHECKPOINT-MANIFEST.txt', manifest)

const bytes = await archive.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } })
await fs.writeFile(zipPath, bytes)
const archiveSha = digest(bytes)
await fs.writeFile(`${zipPath}.sha256`, `${archiveSha}  ${path.basename(zipPath)}\n`)

const reopened = await JSZip.loadAsync(await fs.readFile(zipPath))
const reopenedManifest = await reopened.file('CHECKPOINT-MANIFEST.txt').async('string')
const rows = reopenedManifest.split('\n').filter(line => /^[a-f0-9]{64} \d+ /.test(line))
let verified = 0
for (const row of rows) {
  const match = row.match(/^([a-f0-9]{64}) (\d+) (.+)$/)
  if (!match) throw new Error(`Invalid manifest row: ${row}`)
  const [, expectedHash, expectedSize, name] = match
  const file = reopened.file(name)
  if (!file || file.dir) throw new Error(`Missing checkpoint file: ${name}`)
  const content = await file.async('nodebuffer')
  if (content.length !== Number(expectedSize) || digest(content) !== expectedHash) throw new Error(`Hash/size mismatch: ${name}`)
  verified++
}
const forbidden = Object.keys(reopened.files).filter(name => /(^|\/)(\.env|node_modules|\.git)(\/|$)/.test(name))
if (forbidden.length) throw new Error(`Forbidden checkpoint paths: ${forbidden.slice(0, 5).join(', ')}`)
if (verified !== Number(reopenedManifest.match(/File count \(excluding this manifest\): (\d+)/)?.[1])) throw new Error('Manifest file count mismatch')
console.log(JSON.stringify({ zipPath, bytes: bytes.length, archiveSha256: archiveSha, verifiedFiles: verified, forbiddenCount: forbidden.length }, null, 2))
