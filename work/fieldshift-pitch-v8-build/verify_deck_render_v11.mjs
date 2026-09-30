import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const digest = data => createHash("sha256").update(data).digest("hex");
const rows = [];
for (let slide = 1; slide <= 8; slide += 1) {
  const file = `slide-${slide}.png`;
  const source = await fs.readFile(path.join(buildDir, "final-render-v10", file));
  const updated = await fs.readFile(path.join(buildDir, "final-render-v11", file));
  const sourceHash = digest(source);
  const updatedHash = digest(updated);
  const changed = sourceHash !== updatedHash;
  if (changed !== (slide === 5)) throw new Error(`Unexpected render change on slide ${slide}; only slide 5 should change.`);
  rows.push({ slide, changed, sourceSha256: sourceHash, updatedSha256: updatedHash, bytes: updated.length });
}
console.log(JSON.stringify({ slides: rows.length, onlySlide5Changed: true, rows }, null, 2));
