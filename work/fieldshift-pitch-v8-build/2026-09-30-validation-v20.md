# FieldShift validation v20

**Date:** 30 September 2026 (Asia/Tashkent)

## NASA POWER missing-value handling

- `server/power-history.mjs` now parses only JSON numbers or non-empty numeric strings. `null`, booleans, blank strings, non-finite values, and POWER sentinels at or below -900 are rejected before they can become numeric observations. Annual records still require 12 valid rainfall/temperature pairs.
- `src/lib/power.ts` enables the 2001–2020 climatology baseline only when all 12 monthly precipitation normals are finite, non-negative and all 12 temperature normals are finite and within the app's physical-value bounds. Missing normals no longer turn into zero through `|| 0`; incomplete baselines leave normal/anomaly comparisons unavailable.
- These rules preserve actual zero rainfall while preventing absent values from silently entering annual totals, monthly normals, rainfall anomalies, or temperature anomalies.
- Updated the README, presentation guidance, NASA roadmap, and handoff so data-processing claims match the implementation. NASA's Monthly API documentation confirms the product is year/month analysis-ready output at each parameter's original source resolution: https://power.larc.nasa.gov/docs/services/api/temporal/monthly/

## Build and preview

- `pnpm build` succeeded: TypeScript project build and Vite 6.4.3 production bundle.
- New application bundle: `dist/assets/index-BIOiIuEd.js`; CSS and map vendor hashes unchanged.
- Restarted the preview server from the current app folder on port 4177. The app root and all four referenced JS/CSS assets returned HTTP 200.
- `/api/hls-sample?latitude=41.3&longitude=69.24` and `/api/power-climate-history?latitude=41.3&longitude=69.24` still return HTTP 502 with generic unavailable messages. This is a preview-route result; no new NASA numeric response or NASA outage was inferred.
- No formal test suite was added or run.

## Preserved evidence

- Pitch deck v9 remains unchanged: 8/8 rendered slides matched v8; the HLS archive speaker note was verified after re-import; native PowerPoint opening remains unverified.
- Checkpoint v19 remains preserved. Checkpoint v20 contains the updated source, production build, docs, deck, research, and verification receipts.
