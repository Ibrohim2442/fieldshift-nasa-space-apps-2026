import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(buildDir, "../..");
const outputDir = path.join(workspaceDir, "outputs");
const zipPath = path.join(outputDir, "FieldShift-checkpoint-2026-09-30-v14.zip");
if (await fs.stat(zipPath).then(() => true).catch(() => false)) throw new Error(`Checkpoint already exists: ${zipPath}`);

const zip = new JSZip();
const includedPaths = [];
async function addAppTree(localDir, archiveDir) {
  for (const entry of await fs.readdir(localDir, { withFileTypes: true })) {
    if (entry.name === ".env" || entry.name === "node_modules" || entry.name === ".git") continue;
    const localPath = path.join(localDir, entry.name);
    const archivePath = `${archiveDir}/${entry.name}`;
    if (entry.isDirectory()) await addAppTree(localPath, archivePath);
    else if (entry.isFile()) {
      zip.file(archivePath, await fs.readFile(localPath));
      includedPaths.push(archivePath);
    }
  }
}
async function addFile(localPath, archivePath) {
  zip.file(archivePath, await fs.readFile(localPath));
  includedPaths.push(archivePath);
}

await addAppTree(path.join(outputDir, "fieldshift-react"), "outputs/fieldshift-react");
for (const name of [
  "FieldShift_Judge_Brief_UZ_EN.md",
  ...[3, 4, 5, 6, 7, 8].map(number => `FieldShift_NASA_Space_Apps_Pitch_v${number}.pptx`),
]) await addFile(path.join(outputDir, name), `outputs/${name}`);

const previousBuildDir = path.join(workspaceDir, "work/fieldshift-pitch-v7-build");
for (const name of ["hls_field_live_probe.mjs", "appeears_hls_metadata_probe.mjs"]) {
  await addFile(path.join(previousBuildDir, name), `work/fieldshift-pitch-v7-build/${name}`);
}
const buildFiles = [
  "README.md",
  "edit_deck_v8.mjs",
  "verify_final_v8.mjs",
  "package_checkpoint_v14.mjs",
  "2026-09-30-validation.md",
  ".codex-finalizer/FieldShift_NASA_Space_Apps_Pitch_v8.validation.json",
  "final-render/final-text-notes.inspect.json",
  "final-render/montage.webp",
  ...Array.from({ length: 8 }, (_, index) => `final-render/slide-${String(index + 1).padStart(2, "0")}.png`),
];
for (const name of buildFiles) await addFile(path.join(buildDir, name), `work/fieldshift-pitch-v8-build/${name}`);

const deckPath = path.join(outputDir, "FieldShift_NASA_Space_Apps_Pitch_v8.pptx");
const deckSha256 = createHash("sha256").update(await fs.readFile(deckPath)).digest("hex");
const manifest = [
  "FieldShift portable checkpoint v14",
  "Created: 30 September 2026 (Asia/Tashkent)",
  "Archive paths preserve the workspace tree; extract at the workspace root.",
  "Includes:",
  "- outputs/fieldshift-react: React + TypeScript source, server routes, research docs, and production dist/",
  "- Bilingual NASA Space Apps judge brief and pitch decks v3 through v8",
  "- NASA HLS field and AppEEARS metadata research probes",
  "- v8 edit and verify scripts, finalizer receipt, and renders of all 8 slides",
  "- 30 September NASA evidence, application, deck, and archive verification receipt",
  "Excludes:",
  "- .env secrets",
  "- node_modules dependencies",
  "- .git metadata",
  "Latest verified frontend build: Vite 6.4.3, assets index-DHxtn7jr.js and index-cHHHoQIb.css",
  `Latest pitch deck SHA-256: ${deckSha256}`,
  `Files in archive, including this manifest: ${includedPaths.length + 1}`,
].join("\n") + "\n";
zip.file("CHECKPOINT-MANIFEST.txt", manifest);
const bytes = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 6 } });
await fs.writeFile(zipPath, bytes);
console.log(JSON.stringify({ zipPath, fileCount: includedPaths.length + 1, byteCount: bytes.length, deckSha256 }, null, 2));
