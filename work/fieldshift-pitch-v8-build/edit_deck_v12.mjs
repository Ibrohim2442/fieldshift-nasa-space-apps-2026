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
const sourcePath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v11.pptx");
const rawCandidatePath = path.join(buildDir, "candidate-v12.pptx");
const candidatePath = path.join(buildDir, "candidate-v12-chartfix.pptx");
const finalPath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v12.pptx");
const sourceBytes = await fs.readFile(sourcePath);
const sourceSha256 = createHash("sha256").update(sourceBytes).digest("hex");
if (await fs.stat(finalPath).then(() => true).catch(() => false)) throw new Error("The v12 output already exists.");

const deck = await PresentationFile.importPptx(await FileBlob.load(sourcePath));
if (deck.slides.items.length !== 8) throw new Error("Expected to preserve all 8 slides.");
const notesSnapshot = await deck.inspect({ kind: "notes", maxChars: 100000 });
const climateRecord = notesSnapshot.records.find(record => record.id === "nt/i107q5of" && record.slide === 5);
if (!climateRecord?.text) throw new Error("Could not find the exact slide 5 climate speaker-notes anchor.");
const climateNotes = deck.resolve(climateRecord.id);
const marker = "FieldShift same-date ET₀ method (30-sentabr 2026):";
if (climateNotes.text.includes(marker)) throw new Error("The v12 ET₀ method note is already present.");

const reviewDir = path.join(buildDir, "deck-v12-review");
await fs.mkdir(reviewDir, { recursive: true });
const climateSlide = deck.resolve("sl/i107q5of");
const beforePng = await climateSlide.export({ format: "png", scale: 2 });
const beforeLayout = await climateSlide.export({ format: "layout" });
const beforeMontage = await deck.export({ format: "webp", montage: true, scale: 1 });
const beforePngBytes = new Uint8Array(await beforePng.arrayBuffer());
const beforeLayoutText = await beforeLayout.text();
const beforeMontageBytes = new Uint8Array(await beforeMontage.arrayBuffer());
await fs.writeFile(path.join(reviewDir, "slide-5-before.png"), beforePngBytes);
await fs.writeFile(path.join(reviewDir, "slide-5-before.layout.json"), beforeLayoutText);
await fs.writeFile(path.join(reviewDir, "montage-before.webp"), beforeMontageBytes);

const update = [
  "",
  `${marker} NASA POWER daily ma'lumotidan reference ET₀ faqat T2M, T2M_MAX, T2M_MIN, RH2M, WS2M, ALLSKY_SFC_SW_DWN va PS kirishlari to'liq hamda tekshiruvdan o'tgan UTC sanalarda hisoblanadi. Yomg'in-harorat juft kunlari qamrovini ET₀ uchun to'liq kirishlari bor kunlar qamrovidan alohida ko'rsating.`,
  '"Yogʻin − ET₀" balansi har bir ayni kunning yogʻini va ET₀ qiymatini faqat shu ET₀-toʻliq sanalarda qoʻshadi; pathway suv tanqisligi koeffitsiyenti ham shu sanalardagi yogʻin va ET₀ jami bilan hisoblanadi. FieldShift ET₀-toʻliq kunlar juft yogʻin-harorat sanalarining 80 foizidan kamida boʻlsa oʻrtacha ET₀ va balansni yashiradi hamda koeffitsiyentni qoʻllamaydi. 80 foiz - ilovaning maʼlumot toʻliqligi chegarasi.',
  "Bu NASA POWER panjara meteorologiyasidan olingan standart o't reference estimate; ekin suv talabi yoki sug'orish normasi emas. Nisbiy namlik uchun kunlik o'rtacha RH usuli FAO-56 Eq. 19 ga mos, FAO uni RHmax/RHmin qiymatlari alohida bo'lgan usuldan kamroq ma'qul deydi. Balandlik davr o'rtacha bosimidan taxmin qilinadi. Agar current ET₀ coverage yetmasa, archived slide'dagi 460 mm rainfall'dan suv balansini chiqarmang. ET₀ inputlari uchun negative radiation, 10–120 kPa tashqarisidagi pressure va bir-biriga mos kelmaydigan daily temperatures qatorlari chiqariladi.",
  "Sources:",
  "• NASA POWER Daily API: https://power.larc.nasa.gov/docs/services/api/temporal/daily/",
  "• NASA POWER parameter grids and data sources: https://power.larc.nasa.gov/docs/methodology/data/sources/",
  "• FAO-56 Penman–Monteith method: https://www.fao.org/4/x0490e/x0490e06.htm",
  "• FAO-56 daily meteorological data and RHmean Eq. 19: https://www.fao.org/4/x0490e/x0490e07.htm",
  "• FAO weather-data integrity guidance: https://www.fao.org/4/x0490e/x0490e0m.htm",
].join("\n\n");
climateNotes.setText(`${climateNotes.text.trim()}${update}`);
climateNotes.setVisible(true);

const updatedSnapshot = await deck.inspect({ kind: "notes", maxChars: 100000 });
const updatedRecord = updatedSnapshot.records.find(record => record.id === climateRecord.id && record.slide === 5);
const requiredClaims = [
  marker,
  "80 foizidan kamida",
  "RHmax/RHmin",
  "Yogʻin − ET₀",
  "10–120 kPa",
  "https://www.fao.org/4/x0490e/x0490e07.htm",
];
const missing = requiredClaims.filter(text => !updatedRecord?.text.includes(text));
if (missing.length) throw new Error(`Slide 5 note is missing required method disclosure: ${missing.join(", ")}`);

const afterPng = await climateSlide.export({ format: "png", scale: 2 });
const afterLayout = await climateSlide.export({ format: "layout" });
const afterMontage = await deck.export({ format: "webp", montage: true, scale: 1 });
const afterPngBytes = new Uint8Array(await afterPng.arrayBuffer());
const afterLayoutText = await afterLayout.text();
const afterMontageBytes = new Uint8Array(await afterMontage.arrayBuffer());
await fs.writeFile(path.join(reviewDir, "slide-5-after.png"), afterPngBytes);
await fs.writeFile(path.join(reviewDir, "slide-5-after.layout.json"), afterLayoutText);
await fs.writeFile(path.join(reviewDir, "montage-after.webp"), afterMontageBytes);
const digest = data => createHash("sha256").update(data).digest("hex");
if (digest(beforePngBytes) !== digest(afterPngBytes) || beforeLayoutText !== afterLayoutText || digest(beforeMontageBytes) !== digest(afterMontageBytes)) {
  throw new Error("A speaker-notes-only update unexpectedly changed slide visuals or layout.");
}

await (await PresentationFile.exportPptx(deck)).save(rawCandidatePath);

// Artifact Tool re-export can drop externalData workbook links; restore unchanged native chart parts.
const sourcePackage = await JSZip.loadAsync(sourceBytes);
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
const stagingDir = path.join(buildDir, ".codex-finalizer-v12");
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
  receiptPath: path.join(stagingDir, "FieldShift_NASA_Space_Apps_Pitch_v12.validation.json"),
});
await fs.writeFile(path.join(buildDir, "finalization-result-v12.json"), JSON.stringify(result, null, 2), "utf8");
console.log(JSON.stringify({ finalPath, sourceSha256, slideCount: deck.slides.items.length, methodNoteVerified: true, slide5VisualSha256Unchanged: digest(beforePngBytes), montageSha256Unchanged: digest(beforeMontageBytes), result }, null, 2));
