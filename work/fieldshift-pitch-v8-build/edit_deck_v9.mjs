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
const sourcePath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v8.pptx");
const rawCandidatePath = path.join(buildDir, "candidate-v9.pptx");
const candidatePath = path.join(buildDir, "candidate-v9-chartfix.pptx");
const finalPath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v9.pptx");
const sourceSha256 = createHash("sha256").update(await fs.readFile(sourcePath)).digest("hex");
if (await fs.stat(finalPath).then(() => true).catch(() => false)) throw new Error("The v9 output already exists.");

const deck = await PresentationFile.importPptx(await FileBlob.load(sourcePath));
if (deck.slides.items.length !== 8) throw new Error("Expected to preserve all 8 slides.");

const hlsNotes = deck.resolve("nt/x8f69ofe");
const noteText = hlsNotes.text.trim();
const marker = "FieldShift HLS archive fallback (30-sentabr 2026):";
if (!noteText.includes(marker)) {
  const update = `

${marker} Ilova faqat 41.300000, 69.240000 demo nuqtasida live HLS so'rovi xato bilan tugasa, 29-sentabrda saqlangan NASA javobini ko'rsatadi: to'rtta sahnadan ikkitasi juft NDVI/NDMI berdi (25-may va 10-iyun), ikkitasi juft piksel bermadi, so'rov xatosi qayd etilmadi. Bu slayddagi keyinroq muvaffaqiyatli 1/4 yangilanish emas; ikkala javobda ham eng so'nggi juft kuzatuv 10-iyun, ammo sahna natijalari so'rovlar orasida o'zgarishi mumkin. Ilova kartani ARCHIVE deb belgilab, snapshot tekshirilgan sanani ko'rsatadi. Muvaffaqiyatli live javob, jumladan no-clear-pixel holati, arxivni almashtiradi. Snapshot rotatsiya reytingiga ham, dala chegarasi namunasiga ham kirmaydi.`;
  hlsNotes.setText(`${noteText}${update}`);
  hlsNotes.setVisible(true);
}

const inspection = await deck.inspect({ kind: "notes", maxChars: 100000 });
const updatedNote = inspection.records.find(record => record.id === "nt/x8f69ofe");
if (!updatedNote?.text.includes(marker) || !updatedNote.text.includes("41.300000, 69.240000") || !updatedNote.text.includes("rotatsiya reytingiga")) {
  throw new Error("Could not verify the updated HLS archive speaker note.");
}
await (await PresentationFile.exportPptx(deck)).save(rawCandidatePath);

// Artifact Tool re-export drops externalData workbook links; restore the unchanged native chart parts from v8.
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
const stagingDir = path.join(buildDir, ".codex-finalizer-v9");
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
  receiptPath: path.join(stagingDir, "FieldShift_NASA_Space_Apps_Pitch_v9.validation.json"),
});
await fs.writeFile(path.join(buildDir, "finalization-result-v9.json"), JSON.stringify(result, null, 2), "utf8");
console.log(JSON.stringify({ finalPath, sourceSha256, result }, null, 2));
