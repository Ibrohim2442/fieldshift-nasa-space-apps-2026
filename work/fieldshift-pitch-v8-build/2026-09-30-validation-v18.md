# FieldShift validation v18

**Date:** 30 September 2026 (Asia/Tashkent)

## App preview

- `http://localhost:4177/` returns HTTP 200 and serves the current React production build. The linked demo route is `http://localhost:4177/#satellite`.
- Current assets: `index-BGGtaiGB.js`, `index-BuFdTJ83.css`, `map-vendor-SUIWnIc-.js`, and `map-vendor-CIGW-MKW.css`.
- The local HLS point and POWER-history proxy routes returned HTTP 502 on the latest captured refresh. This is a preview-route failure and does not establish that NASA upstream services were unavailable.
- At exactly 41.300000, 69.240000, HLS offline behavior can show the preserved NASA response verified on 29 September 2026 only after a failed live point request. The saved response has two paired observations, two no-pair scenes, and zero request failures. Successful live responses, including no-clear, take precedence. The snapshot is excluded from pathway ranks and field-boundary summaries.

## Pitch deck v9

- Output: `outputs/FieldShift_NASA_Space_Apps_Pitch_v9.pptx`.
- Change from v8: speaker notes on slide 6 now explain the app's exact-pin archive fallback and distinguish the saved two-of-four response from the later one-of-four slide evidence. Slide content and visuals were not changed.
- Finalizer passed: 8 slides, package integrity with 0 findings, layout with 0 findings, Segoe UI reference font policy, two native charts and embedded workbooks on slide 5, and first-party Artifact Tool import.
- Re-imported final deck and verified the saved speaker note text.
- Rendered all 8 slides. SHA-256 comparisons of the v8 and v9 slide PNGs matched for all eight slides. Reviewed slide 6 at full size and the existing eight-slide montage.
- Final deck SHA-256: `23c03b9aa248f278c8dd2e1da526d8568eaee057f365c2a36dc906dac20e2a5d`.
- Native PowerPoint opening was not verified. No formal test suite was run.

## Checkpoint

- Portable archive: `outputs/FieldShift-checkpoint-2026-09-30-v18.zip`.
- The packager round-trips and SHA-256 checks every included file, checks required and excluded paths, and writes an archive checksum sidecar.
