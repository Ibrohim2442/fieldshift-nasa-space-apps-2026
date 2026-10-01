import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import JSZip from './node_modules/jszip/lib/index.js'

const root = path.resolve(import.meta.dirname, '../..')
const appRoot = path.join(root, 'outputs/fieldshift-react')
const baseline = path.join(root, 'outputs/FieldShift-checkpoint-2026-10-01-v66.zip')
const prefix = 'outputs/fieldshift-react/'
const protectedSource = name => name === 'vite.config.ts'
  || name.startsWith('src/') && /\.(?:ts|tsx)$/.test(name)
  || name.startsWith('server/') && name.endsWith('.mjs')
  || name === 'package.json'
  || name === 'pnpm-lock.yaml'
const digest = bytes => createHash('sha256').update(bytes).digest('hex')

const archive = await JSZip.loadAsync(await fs.readFile(baseline))
const baselineNames = Object.keys(archive.files)
  .filter(name => name.startsWith(prefix) && !archive.files[name].dir && protectedSource(name.slice(prefix.length)))
  .sort()

let matched = 0
for (const name of baselineNames) {
  const relative = name.slice(prefix.length)
  const current = await fs.readFile(path.join(appRoot, relative))
  const saved = await archive.files[name].async('nodebuffer')
  assert.equal(digest(current), digest(saved), `Protected functionality source changed: ${relative}`)
  matched++
}

async function walk(directory, relative = '') {
  const names = []
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.git'].includes(entry.name)) continue
    const next = path.posix.join(relative, entry.name)
    if (entry.isDirectory()) names.push(...await walk(path.join(directory, entry.name), next))
    else if (entry.isFile() && protectedSource(next)) names.push(`${prefix}${next}`)
  }
  return names
}

const currentNames = (await walk(appRoot)).sort()
assert.deepEqual(currentNames, baselineNames, 'Protected functionality source file list changed')
console.log(JSON.stringify({ baseline: path.basename(baseline), matchedFunctionalityFiles: matched, changedFunctionalityFiles: 0 }, null, 2))
