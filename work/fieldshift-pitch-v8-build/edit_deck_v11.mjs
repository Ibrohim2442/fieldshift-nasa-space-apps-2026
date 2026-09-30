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
const sourcePath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v10.pptx");
const rawCandidatePath = path.join(buildDir, "candidate-v11.pptx");
const candidatePath = path.join(buildDir, "candidate-v11-chartfix.pptx");
const finalPath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v11.pptx");
const sourceSha256 = createHash("sha256").update(await fs.readFile(sourcePath)).digest("hex");
if (await fs.stat(finalPath).then(() => true).catch(() => false)) throw new Error("The v11 output already exists.");

const deck = await PresentationFile.importPptx(await FileBlob.load(sourcePath));
if (deck.slides.items.length !== 8) throw new Error("Expected to preserve all 8 slides.");

const oldSubtitle = "Tashkent demo point · 41.30° N, 69.24° E · not a surveyed farm";
const newSubtitle = "Tashkent demo point · 41.30° N, 69.24° E · archived snapshot (29 Sep 2026) · not a surveyed farm";
const subtitleSnapshot = await deck.inspect({ kind: "textbox", search: "Tashkent demo point", maxChars: 5000 });
const slideSnapshot = await deck.inspect({ kind: "slide", maxChars: 5000 });
const subtitleRecord = subtitleSnapshot.records.find(record => record.slide === 5 && record.text === oldSubtitle);
const slideRecord = slideSnapshot.records.find(record => record.slide === 5);
if (!subtitleRecord?.id || !slideRecord?.id) throw new Error("Could not find the exact slide 5 demo-point subtitle anchor.");
const climateSlide = deck.resolve(slideRecord.id);
const reviewDir = path.join(buildDir, "deck-v11-review");
await fs.mkdir(reviewDir, { recursive: true });
const previewBefore = await climateSlide.export({ format: "png", scale: 2 });
await fs.writeFile(path.join(reviewDir, "slide-5-before.png"), new Uint8Array(await previewBefore.arrayBuffer()));
const layoutBefore = await climateSlide.export({ format: "layout" });
await fs.writeFile(path.join(reviewDir, "slide-5-before.layout.json"), await layoutBefore.text());
deck.resolve(subtitleRecord.id).text.replace(oldSubtitle, newSubtitle);
const previewAfter = await climateSlide.export({ format: "png", scale: 2 });
await fs.writeFile(path.join(reviewDir, "slide-5-after.png"), new Uint8Array(await previewAfter.arrayBuffer()));
const layoutAfter = await climateSlide.export({ format: "layout" });
await fs.writeFile(path.join(reviewDir, "slide-5-after.layout.json"), await layoutAfter.text());
const updatedSubtitleSnapshot = await deck.inspect({ target: { id: subtitleRecord.id, beforeLines: 1, afterLines: 1 }, kind: "textbox", maxChars: 2000 });
if (!updatedSubtitleSnapshot.records.some(record => record.id === subtitleRecord.id && record.text === newSubtitle)) {
  throw new Error("Could not verify the visible archived-snapshot disclosure.");
}

const hlsNotes = deck.resolve("nt/x8f69ofe");
const noteText = hlsNotes.text.trim();
const marker = "FieldShift HLS archive fallback (30-sentabr 2026):";
if (!noteText.includes(marker)) {
  const update = `

${marker} Ilova faqat 41.300000, 69.240000 demo nuqtasida live HLS so'rovi xato bilan tugasa, 29-sentabrda saqlangan NASA javobini ko'rsatadi: to'rtta sahnadan ikkitasi juft NDVI/NDMI berdi (25-may va 10-iyun), ikkitasi juft piksel bermadi, so'rov xatosi qayd etilmadi. Bu slayddagi keyinroq muvaffaqiyatli 1/4 yangilanish emas; ikkala javobda ham eng so'nggi juft kuzatuv 10-iyun, ammo sahna natijalari so'rovlar orasida o'zgarishi mumkin. Ilova kartani ARCHIVE deb belgilab, snapshot tekshirilgan sanani ko'rsatadi. Muvaffaqiyatli live javob, jumladan no-clear-pixel holati, arxivni almashtiradi. Snapshot rotatsiya reytingiga ham, dala chegarasi namunasiga ham kirmaydi.`;
  hlsNotes.setText(`${noteText}${update}`);
  hlsNotes.setVisible(true);
}

const climateNotes = deck.resolve("nt/i107q5of");
const climateMarker = "FieldShift daily-window caveat (30-sentabr 2026):";
if (!climateNotes.text.includes(climateMarker)) {
  const update = `

${climateMarker} Slayd tasviridagi 460 mm yog'in va 16.2 °C o'rtacha harorat 2025-09-01–2026-08-31 davriga tegishli eski, 29-sentabr demo tasviridan olingan; unda valid juft kunlar soni ko'rsatilmagan. Bu raqamlarni joriy live natija deb aytmang va 365/365 kun qamrovi bor deb taxmin qilmang. Hozirgi ilova NASA POWER daily ma'lumoti yuklansa, yog'in-harorat juft kunlari soni va qamrov foizini ko'rsatadi; live qiymat kelmasa, qiymat aytmang.

NASA POWER daily yog'in 0.1° GPM IMERG; yaqin davr UTC qatori bir necha oy davomida Late va Final Run qiymatlarini aralashtirishi mumkin. NASA yog'in iqlim trendini tahlil qilishda near-real-time oxiridan taxminan 3.5 oy orqada tugatishni tavsiya qiladi. FieldShiftning oldingi 12 to'liq oylik oynasi yaqindagi sharoitni ko'rish uchun, final trend emas. Ko'p yillik qiyaliklar alohida POWER Monthly endpointidan olingan; ular tavsifiy OLS, statistik ahamiyat yoki sababiy ta'sirni ko'rsatmaydi.

Sources:
• NASA POWER data-source and trend-window guidance: https://power.larc.nasa.gov/docs/methodology/data/sources/
• NASA POWER Daily API and UTC time standard: https://power.larc.nasa.gov/docs/services/api/temporal/daily/`;
  climateNotes.setText(`${climateNotes.text.trim()}${update}`);
  climateNotes.setVisible(true);
}

const networkMarker = "FieldShift local network diagnosis (30-sentabr 2026):";
if (!hlsNotes.text.includes(networkMarker)) {
  const update = `

${networkMarker} Joriy workspace previewida Node v24.19.0 tashqi NASA POWER so'roviga fetch error EACCES oldi; shu serverning POWER, HLS va NEX route loglarida ham fetch failed qayd etildi. HTTP 502 faqat shu lokal processdan yangi javob olinmaganini bildiradi; NASA xizmatlari ishlamayapti degani emas. Live ma'lumotni faqat network-enabled ishga tushirishda qayta tekshiring. Tashkentdagi arxivli HLS snapshot aniq nuqta uchun tarixiy zaxira sifatida qoladi, joriy kuzatuv emas.`;
  hlsNotes.setText(`${hlsNotes.text.trim()}${update}`);
  hlsNotes.setVisible(true);
}

const inspection = await deck.inspect({ kind: "notes", maxChars: 100000 });
const updatedNote = inspection.records.find(record => record.id === "nt/x8f69ofe");
const updatedClimateNote = inspection.records.find(record => record.id === "nt/i107q5of");
if (!updatedNote?.text.includes(marker) || !updatedNote.text.includes("41.300000, 69.240000") || !updatedNote.text.includes("rotatsiya reytingiga") || !updatedNote.text.includes(networkMarker)
  || !updatedClimateNote?.text.includes(climateMarker) || !updatedClimateNote.text.includes("3.5 oy") || !updatedClimateNote.text.includes("juft kunlar soni")) {
  throw new Error("Could not verify the updated climate and runtime speaker notes.");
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
const stagingDir = path.join(buildDir, ".codex-finalizer-v11");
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
  receiptPath: path.join(stagingDir, "FieldShift_NASA_Space_Apps_Pitch_v11.validation.json"),
});
await fs.writeFile(path.join(buildDir, "finalization-result-v11.json"), JSON.stringify(result, null, 2), "utf8");
console.log(JSON.stringify({ finalPath, sourceSha256, result }, null, 2));
