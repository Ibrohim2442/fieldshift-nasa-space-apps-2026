import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const digest = data => createHash("sha256").update(data).digest("hex");
const rows = [];
for (let slide = 1; slide <= 8; slide += 1) {
  const file = `slide-${slide}.png`;
  const source = await fs.readFile(path.join(buildDir, "final-render-v9-parity", file));
  const updated = await fs.readFile(path.join(buildDir, "final-render-v10", file));
  const sourceHash = digest(source);
  const updatedHash = digest(updated);
  if (sourceHash !== updatedHash) throw new Error(`Slide ${slide} rendered differently between v9 and v10.`);
  rows.push({ slide, sha256: updatedHash, bytes: updated.length });
}
console.log(JSON.stringify({ slides: rows.length, allPixelIdentical: true, rows }, null, 2));
