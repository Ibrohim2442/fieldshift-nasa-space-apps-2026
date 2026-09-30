import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { FileBlob, PresentationFile } from "@oai/artifact-tool";
import JSZip from "jszip";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(buildDir, "../..");
const skillDir = "C:/Users/Lenovo/.codex/plugins/cache/openai-primary-runtime/presentations/26.909.12148/skills/presentations";
const pythonExecutable = "C:/Users/Lenovo/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe";
const sourcePath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v7.pptx");
const rawCandidatePath = path.join(buildDir, "candidate-v8.pptx");
const candidatePath = path.join(buildDir, "candidate-v8-chartfix.pptx");
const finalPath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v8.pptx");
const sourceSha256 = createHash("sha256").update(await fs.readFile(sourcePath)).digest("hex");
if (await fs.stat(finalPath).then(() => true).catch(() => false)) throw new Error("The v8 output already exists.");

const deck = await PresentationFile.importPptx(await FileBlob.load(sourcePath));
if (deck.slides.items.length !== 8) throw new Error("Expected to preserve all 8 slides.");

const hlsNotes = deck.resolve("nt/x8f69ofe");
const noteText = hlsNotes.text.trim();
const marker = "Mahalliy previewni qayta tekshirish (30-sentabr 2026):";
if (!noteText.includes(marker)) {
  const update = `

${marker} Eng so'nggi tasdiqlangan Tashkent HLS nuqtasi 2026-06-10 dagi NDVI 0.536296 va NDMI 0.243368; 30-sentabr holatida 112 kunlik. 29-sentabrning oxirgi muvaffaqiyatli yangilanishida tanlangan to'rtta sahnadan bittasi juft piksel qaytargan. 30-sentabrda mahalliy FieldShift preview route'lari /api/hls-sample va /api/power-climate-history HTTP 502 qaytardi. Bu preview chegarasidagi xatoni ko'rsatadi; NASA upstream xizmatlari ishlamayotganini isbotlamaydi. Bugun yangi NASA pikseli yoki POWER tarixi tasdiqlanmadi. Taqdimotdan oldin qayta yangilang; muvaffaqiyatsiz so'rovni live deb ko'rsatmang.

NASA nominal HLS latency'sini 1.7 kun deb beradi, agar barcha Level-1 va yordamchi atmosfera ma'lumotlari vaqtida kelsa. Bu shartli latency CMR/ImageServer katalog tafovutini izohlamaydi.

Sources:
• NASA HLS status, product coverage, and conditional latency: https://hls.gsfc.nasa.gov/hls-data/
• NASA HLS data access and caveats: https://hls.gsfc.nasa.gov/data-access-and-tools/
• NASA CMR Search API: https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html`;
  hlsNotes.setText(`${noteText}${update}`);
  hlsNotes.setVisible(true);
}

const inspection = await deck.inspect({ kind: "notes", maxChars: 100000 });
const updatedNote = inspection.records.find(record => record.id === "nt/x8f69ofe");
if (!updatedNote?.text.includes(marker) || !updatedNote.text.includes("HTTP 502")) {
  throw new Error("Could not verify the updated HLS speaker note.");
}
await (await PresentationFile.exportPptx(deck)).save(rawCandidatePath);

// Artifact Tool re-export drops externalData workbook links; restore the unchanged native chart parts from v7.
const sourcePackage = await JSZip.loadAsync(await fs.readFile(sourcePath));
const candidatePackage = await JSZip.loadAsync(await fs.readFile(rawCandidatePath));
const chartParts = [
  "ppt/slides/charts/chart1.xml",
  "ppt/slides/charts/chart2.xml",
  "ppt/slides/charts/_rels/chart1.xml.rels",
  "ppt/slides/charts/_rels/chart2.xml.rels",
  "ppt/embeddings/chart-data-snapshot-001.xlsx",
  "ppt/embeddings/chart-data-snapshot-002.xlsx",
];
for (const part of chartParts) {
  const entry = sourcePackage.file(part);
  if (!entry) throw new Error(`Missing unchanged chart source part: ${part}`);
  candidatePackage.file(part, await entry.async("nodebuffer"));
}
let contentTypes = await candidatePackage.file("[Content_Types].xml").async("string");
if (!/<Default\b[^>]*Extension="xlsx"/.test(contentTypes)) {
  contentTypes = contentTypes.replace("</Types>", '<Default Extension="xlsx" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"/></Types>');
  candidatePackage.file("[Content_Types].xml", contentTypes);
}
await fs.writeFile(candidatePath, await candidatePackage.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 6 } }));

const { finalizePresentation } = await import(pathToFileURL(path.join(skillDir, "container_tools/artifact_tool_utils.mjs")).href);
const stagingDir = path.join(buildDir, ".codex-finalizer");
await fs.mkdir(stagingDir, { recursive: true });
const result = await finalizePresentation({
  workspaceDir,
  candidatePath,
  finalPath,
  explicitTotalSlideCount: 8,
  requiredNativeChartOwnerSlides: [5],
  requiredEmbeddedWorkbookChartOwnerSlides: [5],
  requiredNativeTableOwnerSlides: [],
  pythonExecutable,
  integrityValidatorPath: path.join(skillDir, "container_tools/inspect_presentation_package_integrity.py"),
  layoutValidatorPath: path.join(skillDir, "container_tools/inspect_presentation_layout_geometry.py"),
  layoutArgs: ["--expected-slide-size-emu", "12192000,6858000", "--validate-heading-fit", "--validate-bullet-geometry"],
  fontPolicy: { basis: "reference", families: ["Segoe UI"], referencePath: sourcePath, referenceSha256: sourceSha256 },
  verifyArtifactToolImport: true,
  receiptPath: path.join(stagingDir, "FieldShift_NASA_Space_Apps_Pitch_v8.validation.json"),
});
await fs.writeFile(path.join(buildDir, "finalization-result.json"), JSON.stringify(result, null, 2), "utf8");
console.log(JSON.stringify({ finalPath, sourceSha256, result }, null, 2));
