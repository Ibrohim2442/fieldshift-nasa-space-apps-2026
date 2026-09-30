import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const digest = data => createHash("sha256").update(data).digest("hex");
const rows = [];
for (let slide = 1; slide <= 8; slide += 1) {
  const file = `slide-${slide}.png`;
  const source = await fs.readFile(path.join(buildDir, "final-render-v11", file));
  const updated = await fs.readFile(path.join(buildDir, "final-render-v12", file));
  const sourceHash = digest(source);
  const updatedHash = digest(updated);
  if (sourceHash !== updatedHash) throw new Error(`Speaker-notes-only v12 changed rendered slide ${slide}.`);
  rows.push({ slide, pixelIdentical: true, sha256: updatedHash, bytes: updated.length });
}
const result = { slides: rows.length, allSlidesPixelIdenticalToV11: true, rows };
await fs.writeFile(path.join(buildDir, "deck-v12-review/render-parity-v11-v12.json"), JSON.stringify(result, null, 2), "utf8");
console.log(JSON.stringify(result, null, 2));
