# FieldShift validation receipt v31

Date: 30 September 2026 (Asia/Tashkent)

## NASA scenario evidence

- Rechecked NASA's official NEX-GDDP-CMIP6 product page and NCCS data-collection documentation.
- Updated the app roadmap, presentation guide, and judge brief: the current crossing-year COG displays two selected GCMs and no ensemble spread; it is context only, not an agronomic recommendation. NASA says the underlying dataset is intended for scientific research and advises qualified-expert consultation for other uses.
- Source links: [NASA NEX-GDDP-CMIP6 use guidance](https://www.nasa.gov/nasa-earth-exchange-nex/gddp/downscaled-climate-projections-nex-gddp-cmip6/), [NASA NCCS collection](https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/), and [NASA technical note](https://www.nccs.nasa.gov/sites/default/files/NEX-GDDP-CMIP6-v2-Tech_Note.pdf).

## App runtime and build

- Local preview `http://localhost:4177/` returned HTTP 200 and referenced `assets/index-5ddPQcKC.js` (211,055 bytes), plus the current three CSS/map assets.
- `/api/power-climate-history?latitude=41.3&longitude=69.24` and `/api/hls-sample?latitude=41.3&longitude=69.24` both returned HTTP 502. This is evidence that the local proxy did not deliver fresh data, not evidence of a NASA upstream outage.
- A repeat `pnpm build` completed TypeScript compilation but Vite exited with a V8 zone-allocation out-of-memory error, including when `NODE_OPTIONS=--max-old-space-size=1024` was set. The prior `dist/` asset set remained present and the preview still served it after the failed attempts. Application source code was unchanged in this update.
- No new NASA numeric sample was inferred; network-enabled live-data verification remains a pre-presentation action.

## Pitch and checkpoint carry-forward

- Pitch deck v12 is unchanged from v30. It has 8 slides, the same-date ET0 disclosure in slide 5 notes, and all eight rendered slides are byte-identical to v11. Finalization and note verification are recorded in `2026-09-30-validation-v30.md`.
- The v31 package includes the updated NEX science-use caveat, the 30 September port-4177/API status, the React source and previously built `dist/`, pitch v12, and prior checkpoints' NASA evidence.
- Checkpoint archive verification is recorded in the adjacent `.sha256` sidecar and the independent verifier output; run `node work/fieldshift-pitch-v8-build/verify_checkpoint_v31.mjs` from the workspace root to recheck manifest membership, file hashes/sizes, required items, and forbidden paths.
- Independent verification passed: 216 archive entries including the manifest; 215 per-file SHA-256 and byte-count checks; 76 required artifacts; 0 forbidden paths. The archive digest is in the adjacent `.sha256` sidecar.
- Team review, actual in-browser visual inspection, native PowerPoint opening, and a network-enabled NASA data refresh are still outstanding.
