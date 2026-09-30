import fs from "node:fs/promises";

const sourcePath = new URL("../../outputs/fieldshift-react/src/App.tsx", import.meta.url);
let source = await fs.readFile(sourcePath, "utf8");

const replacements = [
  [
    "not yield predictions or measured soil-health gains.</>:<>FieldShift compares research-informed crop sequences with transparent rules; these scores are planning heuristics, not yield predictions.</>}</p>",
    "not yield predictions or measured soil-health gains.</>:<>FieldShift compares research-informed crop sequences with transparent rules; these scores are planning heuristics, not yield predictions.</>} Candidate sequences come from Uzbekistan field studies in Karshi, Tashkent Region, and Khorezm; outside those production settings, treat them as examples, not locally validated options.</p>",
  ],
  [
    "bu hosil prognozi yoki tuproq salomatligi o‘lchovi emas.</>:<>Ekin ketma-ketliklari ochiq qoidalar bilan taqqoslanadi; ballar hosil prognozi emas.</>}</p>",
    "bu hosil prognozi yoki tuproq salomatligi o‘lchovi emas.</>:<>Ekin ketma-ketliklari ochiq qoidalar bilan taqqoslanadi; ballar hosil prognozi emas.</>} Ketma-ketliklar O‘zbekistonning Karshi, Toshkent viloyati va Xorazm dala tadqiqotlaridan olingan; bu hududlardan tashqarida ularni mahalliy tasdiqlangan tavsiya emas, misol sifatida ko‘ring.</p>",
  ],
  [
    "Crop sequences are grounded in cited regional studies, but those studies also varied tillage and residue management, so their results do not isolate crop-sequence effects.",
    "Current candidate rotations come from Uzbekistan field studies in Karshi, Tashkent Region, and Khorezm. Outside those production systems, treat them as examples: coordinates alone do not establish local crop suitability. The studies also varied tillage and residue management, so their results do not isolate crop-sequence effects.",
  ],
];

for (const [before, after] of replacements) {
  const count = source.split(before).length - 1;
  if (count !== 1) throw new Error(`Expected one app-copy match, found ${count}: ${before.slice(0, 80)}`);
  source = source.replace(before, after);
}

await fs.writeFile(sourcePath, source, "utf8");
console.log(JSON.stringify({ source: sourcePath.pathname, replacements: replacements.length, rotationScopeVisibleInRankingAndTour: true }));
