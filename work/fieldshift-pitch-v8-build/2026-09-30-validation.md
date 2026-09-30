# FieldShift checkpoint v14 verification

**Date:** 30 September 2026 (Asia/Tashkent)

## React preview

- `pnpm build`: passed TypeScript compilation and Vite 6.4.3 production bundling.
- Preview server PID 7200 remained alive on port 4177.
- `GET /`: HTTP 200; latest React bundle `/assets/index-DHxtn7jr.js`: HTTP 200 and contains the NASA HLS status link; stylesheet `/assets/index-cHHHoQIb.css`: HTTP 200.
- NASA-backed requests through this preview: `/api/hls-sample?latitude=41.3&longitude=69.24` and `/api/power-climate-history?latitude=41.3&longitude=69.24` each returned HTTP 502. This establishes no NASA outage; only that these preview routes did not deliver a response. No new HLS point or POWER history was verified today.
- Last confirmed HLS point remains 10 June 2026 (NDVI 0.536296, NDMI 0.243368), 112 days old on this snapshot. Keep it labeled ARCHIVE. POWER's last verified series ends in 2025.

## NASA evidence

- NASA's HLS status page says nominal product latency is 1.7 days only when Level-1 and auxiliary atmospheric inputs are available. This conditional latency does not resolve the previously observed CMR/ImageServer catalog gap.
- The NASA HLS page also reports historical processing of its HLS Vegetation Index suite underway for completion in 2026. This is HLS-VI processing context, not evidence for the cause of the base L30/S30 ImageServer date mismatch.
- Source checked: https://hls.gsfc.nasa.gov/hls-data/

## Pitch deck v8

- 8 slides imported successfully; both editable charts on slide 5 and their embedded workbooks passed the finalizer's chart contract.
- Package integrity, slide geometry, font policy, first-party Artifact Tool import, and HLS speaker-note verification passed.
- Every slide was rendered; the 8-slide montage and HLS slide were visually reviewed. The original visual design remains intact.
- Native PowerPoint opening was not verified.

## Checkpoint archive

- Contains the current React source and `dist/`, bilingual judge brief, research and demo guides, pitch decks v3-v8, v8 edit/verification sources, NASA HLS probes, deck validation receipt, and all final slide renders.
- `.env`, `node_modules`, and `.git` are excluded.
