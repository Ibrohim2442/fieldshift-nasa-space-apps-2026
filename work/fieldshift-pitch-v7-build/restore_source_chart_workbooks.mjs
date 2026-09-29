import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(buildDir, "../..");
const sourcePath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v6.pptx");
const candidatePath = path.join(buildDir, "candidate.pptx");
const outputPath = path.join(buildDir, "candidate-chartfix.pptx");

const source = await JSZip.loadAsync(await fs.readFile(sourcePath));
const candidate = await JSZip.loadAsync(await fs.readFile(candidatePath));
const copiedParts = [
  "ppt/slides/charts/chart1.xml",
  "ppt/slides/charts/chart2.xml",
  "ppt/slides/charts/_rels/chart1.xml.rels",
  "ppt/slides/charts/_rels/chart2.xml.rels",
  "ppt/embeddings/chart-data-snapshot-001.xlsx",
  "ppt/embeddings/chart-data-snapshot-002.xlsx",
];

for (const name of copiedParts) {
  const entry = source.file(name);
  if (!entry) throw new Error(`Missing original chart source part: ${name}`);
  candidate.file(name, await entry.async("nodebuffer"));
}

let contentTypes = await candidate.file("[Content_Types].xml").async("string");
if (!/<Default\b[^>]*Extension="xlsx"/.test(contentTypes)) {
  contentTypes = contentTypes.replace(
    "</Types>",
    '<Default Extension="xlsx" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"/></Types>',
  );
  candidate.file("[Content_Types].xml", contentTypes);
}

const output = await candidate.generateAsync({
  type: "nodebuffer",
  compression: "DEFLATE",
  compressionOptions: { level: 6 },
});
await fs.writeFile(outputPath, output);
console.log(JSON.stringify({ outputPath, copiedParts, byteCount: output.length }, null, 2));
