import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FileBlob, PresentationFile } from "@oai/artifact-tool";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const workspace = path.resolve(buildDir, "../..");
const sourcePath = path.join(workspace, "outputs/FieldShift_NASA_Space_Apps_Pitch_v6.pptx");
const candidatePath = path.join(buildDir, "candidate.pptx");
const deck = await PresentationFile.importPptx(await FileBlob.load(sourcePath));
if (deck.slides.items.length !== 8) throw new Error("Expected to preserve all 8 source slides.");

const replacements = [
  ["sh/h4bupgn6", "2 of 4 scenes had paired clear pixels · ARCHIVE", "Latest refresh: 1/4 scenes had a paired pixel · ARCHIVE"],
  ["sh/w32twb6l", "Previous pair · 25 May 2026 · 0.667 NDVI / 0.291 NDMI", "Prior refresh also returned 25 May · 0.667 NDVI / 0.291 NDMI"],
  ["sh/gv29g7q5", "NASA GIBS adds dated map imagery for regional context; its colors are not measurements at the field pin.", "GIBS colors are regional context, not field values. SMAP L4 is model-assisted at 9 km; POWER root wetness is separate."],
];
for (const [id, oldText, newText] of replacements) {
  const target = deck.resolve(id);
  if (target.text.toString().includes(newText)) continue;
  if (!target.text.toString().includes(oldText)) throw new Error(`Expected source copy not found in ${id}.`);
  target.text.replace(oldText, newText);
}

const scaleNotes = deck.resolve("nt/jyx0ra1s");
const scaleText = scaleNotes.text.trim();
const scaleAppend = `

SMAP L4 ham dala nuqtasidagi o‘lchov emas. Bu 9 km va 3 soatlik model tahlili: SMAP L-band kuzatuvlari yer-sirt modeliga qo‘shiladi. Xarita qatlamidagi ranglar hududiy ko‘rinish beradi. NASA POWER GWETROOT esa MERRA-2 ning boshqa chuqurlik va vaqt qadamidagi model ko‘rsatkichi; bu ikki signalni bitta qiymatga birlashtirmaymiz.

Joriy status (29 sentabr 2026): NSIDC SMAP Standard mahsulotlarining 2026-yil 14-maydan 28-iyulgacha bo‘lgan ma’lumotlarini geolokatsiya muammosi sabab qayta ishlayotganini bildirgan. Shu davrdan olingan raqamni aytishdan oldin hozirgi versiya va sifat bayroqlarini tekshiring. Faylga kirish uchun Earthdata Login kerak.

Sources:
• SMAP L4 v8 and status: https://nsidc.org/data/spl4smgp/versions/8
• NSIDC SMAP subset services: https://nsidc.org/data/user-resources/help-center/what-data-subsetting-reformatting-and-reprojection-services-are-available-smap-data
• NASA POWER MERRA-2 root-zone moisture: https://gs6101-gmao.gsfc.nasa.gov/gmao-products/merra-2/faq_merra-2/`;
if (!scaleText.includes("SMAP L4 ham dala nuqtasidagi o‘lchov emas.")) {
  scaleNotes.setText(`${scaleText}${scaleAppend}`);
  scaleNotes.setVisible(true);
}

const hlsNotes = deck.resolve("nt/x8f69ofe");
const hlsText = hlsNotes.text.trim();
const oldResult = "Tanlangan to‘rtta sahnadan 2 tasida juft bulutsiz piksel topilgan, 2 tasida yaroqli juft piksel bo‘lmagan; so‘rov xatosi kuzatilmagan. Oldingi qaytgan juft piksel 2026-05-25.";
const newResult = "29-sentabrning eng so‘nggi yangilanishida tanlangan to‘rtta sahnadan 1 tasida juft piksel qaytdi; 3 tasida yaroqli juft piksel bo‘lmadi, so‘rov yoki katalog xatosi kuzatilmadi. Shu kundagi oldingi yangilanishda 2 ta juft kuzatuv, 10-iyun va 25-may, qaytgan; mavjudlik so‘rovlar orasida o‘zgarib turdi.";
if (hlsText.includes(oldResult)) {
  hlsNotes.setText(hlsText.replace(oldResult, newResult));
  hlsNotes.setVisible(true);
} else if (!hlsText.includes("eng so‘nggi yangilanishida tanlangan to‘rtta sahnadan 1 tasida")) {
  throw new Error("Expected HLS scene-count note not found.");
}

const output = await deck.inspect({kind:"textbox,notes", maxChars:100000});
const records = output.records;
const changedIds = new Set(["sh/h4bupgn6","sh/w32twb6l","sh/gv29g7q5","nt/jyx0ra1s","nt/x8f69ofe"]);
const changed = records.filter(record => changedIds.has(record.id));
if (changed.length !== changedIds.size) throw new Error("Could not re-inspect every changed object.");
const pptx = await PresentationFile.exportPptx(deck);
await pptx.save(candidatePath);
for (const [index, name] of [[3,"slide-04"],[5,"slide-06"]]) {
  const slide = deck.slides.getItem(index);
  const png = await slide.export({format:"png", scale:2});
  await fs.writeFile(path.join(buildDir, `${name}-after.png`), new Uint8Array(await png.arrayBuffer()));
  const layout = await slide.export({format:"layout"});
  await fs.writeFile(path.join(buildDir, `${name}-after.layout.json`), await layout.text());
}
const montage = await deck.export({format:"webp", montage:true, scale:1});
await fs.writeFile(path.join(buildDir, "deck-montage-after.webp"), new Uint8Array(await montage.arrayBuffer()));
await fs.writeFile(path.join(buildDir, "edit-inspect.json"), JSON.stringify(changed, null, 2), "utf8");
console.log(JSON.stringify({candidatePath, slideCount:deck.slides.items.length, changed}, null, 2));
