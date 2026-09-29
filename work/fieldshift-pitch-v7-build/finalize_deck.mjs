import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(buildDir, "../..");
const skillDir = "C:/Users/Lenovo/.codex/plugins/cache/openai-primary-runtime/presentations/26.909.12148/skills/presentations";
const pythonExecutable = "C:/Users/Lenovo/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe";
const sourcePath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v6.pptx");
const candidatePath = path.join(buildDir, "candidate-chartfix.pptx");
const finalPath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v7.pptx");
const stagingDir = path.join(buildDir, ".codex-finalizer");
await fs.mkdir(stagingDir, {recursive:true});
await fs.mkdir(path.dirname(finalPath), {recursive:true});
if (await fs.stat(finalPath).then(() => true).catch(() => false)) throw new Error("The v7 output already exists.");

const { finalizePresentation } = await import(pathToFileURL(path.join(skillDir, "container_tools/artifact_tool_utils.mjs")).href);
const result = await finalizePresentation({
  workspaceDir,
  candidatePath,
  finalPath,
  explicitTotalSlideCount: 8,
  requiredNativeChartOwnerSlides: [5],
  materializeLiteralChartWorkbooks: true,
  requiredNativeTableOwnerSlides: [],
  pythonExecutable,
  integrityValidatorPath: path.join(skillDir, "container_tools/inspect_presentation_package_integrity.py"),
  layoutValidatorPath: path.join(skillDir, "container_tools/inspect_presentation_layout_geometry.py"),
  layoutArgs: ["--expected-slide-size-emu", "12192000,6858000", "--validate-heading-fit", "--validate-bullet-geometry"],
  fontPolicy: {basis:"reference", families:["Segoe UI"], referencePath:sourcePath, referenceSha256:"5afe146492082ca4f39cd13762478581a725b7950198e739b224b616ca276b22"},
  verifyArtifactToolImport: true,
  receiptPath: path.join(stagingDir, "FieldShift_NASA_Space_Apps_Pitch_v7.validation.json"),
});
await fs.writeFile(path.join(buildDir, "finalization-result.json"), JSON.stringify(result, null, 2), "utf8");
console.log(JSON.stringify({finalPath, result}, null, 2));



