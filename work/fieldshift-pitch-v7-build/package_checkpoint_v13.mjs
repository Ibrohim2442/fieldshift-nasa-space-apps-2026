import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(buildDir, "../..");
const outputDir = path.join(workspaceDir, "outputs");
const zipPath = path.join(outputDir, "FieldShift-checkpoint-2026-09-29-v13.zip");
if (await fs.stat(zipPath).then(() => true).catch(() => false)) {
  throw new Error(`Checkpoint already exists: ${zipPath}`);
}

const zip = new JSZip();
const includedPaths = [];

async function addAppTree(localDir, archiveDir) {
  for (const entry of await fs.readdir(localDir, { withFileTypes: true })) {
    if (entry.name === ".env" || entry.name === "node_modules" || entry.name === ".git") continue;
    const localPath = path.join(localDir, entry.name);
    const archivePath = `${archiveDir}/${entry.name}`;
    if (entry.isDirectory()) {
      await addAppTree(localPath, archivePath);
    } else if (entry.isFile()) {
      zip.file(archivePath, await fs.readFile(localPath));
      includedPaths.push(archivePath);
    }
  }
}

await addAppTree(path.join(outputDir, "fieldshift-react"), "outputs/fieldshift-react");

const outputFiles = [
  "FieldShift_Judge_Brief_UZ_EN.md",
  ...[3, 4, 5, 6, 7].map((n) => `FieldShift_NASA_Space_Apps_Pitch_v${n}.pptx`),
];
for (const name of outputFiles) {
  const archivePath = `outputs/${name}`;
  zip.file(archivePath, await fs.readFile(path.join(outputDir, name)));
  includedPaths.push(archivePath);
}

const buildFiles = [
  "README.md",
  "edit_deck.mjs",
  "finalize_deck.mjs",
  "restore_source_chart_workbooks.mjs",
  "package_checkpoint_v13.mjs",
  "hls_field_live_probe.mjs",
  "appeears_hls_metadata_probe.mjs",
  ".codex-finalizer/FieldShift_NASA_Space_Apps_Pitch_v7.validation.json",
  "final-render/montage.webp",
  "final-render/final-text-notes.inspect.json",
];
for (const name of buildFiles) {
  const archivePath = `work/fieldshift-pitch-v7-build/${name}`;
  zip.file(archivePath, await fs.readFile(path.join(buildDir, name)));
  includedPaths.push(archivePath);
}

const v7Path = path.join(outputDir, "FieldShift_NASA_Space_Apps_Pitch_v7.pptx");
const v7Bytes = await fs.readFile(v7Path);
const v7Sha256 = createHash("sha256").update(v7Bytes).digest("hex");
const manifest = [
  "FieldShift portable checkpoint v13",
  "Created: 29 September 2026 (Asia/Tashkent)",
  "Archive paths preserve the workspace tree; extract at the workspace root.",
  "Includes:",
  "- outputs/fieldshift-react: React + TypeScript source, server routes, docs, and production dist/",
  "- Bilingual NASA Space Apps judge brief and pitch decks v3 through v7",
  "- work/fieldshift-pitch-v7-build: edit, chart-workbook repair, and finalization scripts",
  "- v7 validation receipt, final slide montage, and final imported text/notes inspection",
  "Excludes:",
  "- .env secrets",
  "- node_modules dependencies",
  "Latest verified frontend build: Vite 6.4.3, assets index-DZ6Ii7ep.js and index-cHHHoQIb.css",
  `Latest pitch deck SHA-256: ${v7Sha256}`,
  `Files in archive, including this manifest: ${includedPaths.length + 1}`,
].join("\n") + "\n";
zip.file("CHECKPOINT-MANIFEST.txt", manifest);

const bytes = await zip.generateAsync({
  type: "nodebuffer",
  compression: "DEFLATE",
  compressionOptions: { level: 6 },
});
await fs.writeFile(zipPath, bytes);
console.log(JSON.stringify({ zipPath, fileCount: includedPaths.length + 1, byteCount: bytes.length, v7Sha256 }, null, 2));
