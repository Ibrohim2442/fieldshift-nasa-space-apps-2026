import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const buildDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(buildDir, "../..");
const skillDir = "C:/Users/Lenovo/.codex/plugins/cache/openai-primary-runtime/presentations/26.909.12148/skills/presentations";
const pythonExecutable = "C:/Users/Lenovo/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe";
const sourcePath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v12.pptx");
const finalPath = path.join(workspaceDir, "outputs/FieldShift_NASA_Space_Apps_Pitch_v13.pptx");
const candidatePath = path.join(buildDir, "candidate-v13-chartfix.pptx");
const stage = JSON.parse(await fs.readFile(path.join(buildDir, "deck-v13-review/edit-stage.json"), "utf8"));
if (await fs.stat(finalPath).then(() => true).catch(() => false)) throw new Error("The v13 output already exists.");
if (stage.candidatePath !== candidatePath || stage.slideCount !== 8 || stage.layoutGeometryUnchanged !== true) throw new Error("The staged deck receipt does not match the expected v13 candidate.");

const { finalizePresentation } = await import(pathToFileURL(path.join(skillDir, "container_tools/artifact_tool_utils.mjs")).href);
const stagingDir = path.join(buildDir, ".codex-finalizer-v13");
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
  fontPolicy: { basis: "reference", families: ["Segoe UI"], referencePath: sourcePath, referenceSha256: stage.sourceSha256 },
  verifyArtifactToolImport: true,
  receiptPath: path.join(stagingDir, "FieldShift_NASA_Space_Apps_Pitch_v13.validation.json"),
});
await fs.writeFile(path.join(buildDir, "finalization-result-v13.json"), JSON.stringify({ finalPath, sourceSha256: stage.sourceSha256, result }, null, 2), "utf8");
console.log(JSON.stringify({ finalPath, sourceSha256: stage.sourceSha256, result }, null, 2));
