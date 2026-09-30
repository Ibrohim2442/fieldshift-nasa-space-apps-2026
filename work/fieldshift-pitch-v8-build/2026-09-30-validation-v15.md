# FieldShift checkpoint v15 verification

**Date:** 30 September 2026 (Asia/Tashkent)

## React app and NASA POWER archive fallback

- `pnpm build`: TypeScript compilation and Vite 6.4.3 production build passed.
- Preview server PID 7200 remained alive on port 4177. The current page, React bundle `/assets/index-BJMxpDUv.js`, and stylesheet `/assets/index-By6m8r8f.css` returned HTTP 200; the served bundle contains the new snapshot label and provenance text.
- NASA-backed local routes `/api/hls-sample?latitude=41.3&longitude=69.24` and `/api/power-climate-history?latitude=41.3&longitude=69.24` returned HTTP 502. This confirms no fresh value arrived through this preview; it does not establish that NASA was unavailable.
- A static archive fallback now supports only the exact demo pin, 41.300000, 69.240000. Its annual values at chart display precision were extracted from the two embedded workbooks in the verified v7/v8 deck. The extracted year series spans 2001–2025; ordinary-least-squares recomputation from the workbook values reproduces +0.28 mm/year precipitation and +0.138 °C/decade temperature slopes. The 2001–2020 rainfall review has no flags.
- The fallback is labeled `VERIFIED SNAPSHOT` and retains the 29 September 2026 verification date. It is included in advisor evidence, the downloaded Markdown brief, and GeoJSON provenance. It does not populate the daily POWER panel or crop-ranking weather inputs. Other coordinates receive no fallback. A successful live monthly response takes precedence.
- The fallback code compiles and is present in the served production bundle. Its rendered appearance was not screenshot-reviewed in this turn; preview assets were verified over HTTP.

## Pitch deck v8

- v8 remains the 8-slide deck with Uzbek speaker notes and the dated 29 September HLS snapshot.
- Finalizer validated package integrity, slide geometry, both editable slide-5 charts with embedded workbooks, font policy, and first-party Artifact Tool import. All 8 slides were rendered and the montage was reviewed. Native PowerPoint opening was not verified.

## Checkpoint archive

- v15 includes the full current React source and `dist/`, research and demo docs, decks v3–v8, v8 builder and verification sources, the two chart-source workbooks, NASA probes, validation receipts, and all 8 slide renders.
- `.env`, `node_modules`, and `.git` are excluded.
