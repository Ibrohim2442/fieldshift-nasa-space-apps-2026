# FieldShift validation receipt v30

Date: 30 September 2026 (Asia/Tashkent)

## Pitch deck v12

- Source: `outputs/FieldShift_NASA_Space_Apps_Pitch_v11.pptx`; output: `outputs/FieldShift_NASA_Space_Apps_Pitch_v12.pptx`.
- Slide 5 Uzbek speaker notes now document which NASA POWER daily inputs feed FAO-56 reference ET0, the same-UTC-date rainfall/ET0 aggregation, the app's 80% ET0-input coverage guard, RHmean Eq. 19's limitation, pressure-derived elevation, plausibility filters, and NASA/FAO source links. Slide-visible content and chart values were not changed.
- Artifact Tool re-import verified all 8 slides, the note claims, the archived-snapshot subtitle, and the retained HLS/network evidence notes. The finalizer reported 0 package-integrity findings and 0 layout warnings, retained two native charts and both embedded workbooks, observed Segoe UI throughout, and passed its first-party import check.
- Same-renderer SHA-256 comparison found all 8 slide PNGs byte-identical to v11. Slide 5 was visually inspected after final export. Native PowerPoint application opening and font rendering remain unverified.
- Final deck SHA-256: `dab0d15ade42006a936cab0efac6ed8529552fb2715ba6549e4d89a23cc2dbb4`.

## React app and data limits

- App source and production build were not changed during the v12 pitch update. The previously verified build is TypeScript/Vite 6.4.3 and references `index-5ddPQcKC.js`, `index-BuFdTJ83.css`, `map-vendor-SUIWnIc-.js`, and `map-vendor-CIGW-MKW.css`.
- On 30 September, `http://localhost:4177/` returned HTTP 200 and referenced the current app bundle. The browser page itself was not visually inspected during this update.
- NASA API availability was not established by this workspace: earlier live requests failed with local `EACCES`/proxy HTTP 502. Recheck those routes from a network-enabled environment before presenting live values. This is not evidence of a NASA outage.
- Team/product feedback and a team-supplied farm boundary remain outstanding. The default Tashkent point and sample polygon are demonstrators, not surveyed farms.

## Portable checkpoint v30

- Bundle: `outputs/FieldShift-checkpoint-2026-09-30-v30.zip`; sidecar: matching `.zip.sha256` file. The packager round-trips included entries, verifies each archived content hash, and excludes `.env`, `node_modules`, and `.git`.
- Independent verifier: run `node work/fieldshift-pitch-v8-build/verify_checkpoint_v30.mjs` from the workspace root. It checks the archive digest against the sidecar, exact manifest membership, every file hash and byte count, required artifacts, and forbidden paths.
- Independent verification passed: 211 archive entries including the manifest; 210 per-file SHA-256 and byte-count checks; 71 required artifacts; 0 forbidden paths. The archive SHA-256 is stored in the adjacent sidecar.
