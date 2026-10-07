# Local-to-production end-to-end parity — 2026-10-07

## Scope

Compared the built local production preview at `http://127.0.0.1:4175/` with the published Netlify application at `https://fieldshift-nasa-space-apps-2026.netlify.app/`. Both used the same synthetic Tashkent demo point (41.30, 69.24); no real farm boundary or station records were used. The Netlify deploy under test was published from `codex/internal` at commit `9ac05a5`.

The app build passed. `pnpm test:functional` passed with 18 application checks and 10 Netlify-adapter checks, with zero external network calls from that automated suite. The suite runs against mocks; the live checks below separately exercised the public NASA and SoilGrids services through the app.

## Results

| User workflow | Built local preview | Netlify production | Result |
| --- | --- | --- | --- |
| Rotation planner | Changed soil, water access, farming system, previous crop, lab salinity, planning priority, crop phases, and selected pathway | Same controls, ordering, selected state, and rendered scores | Parity |
| Station CSV comparison | Imported a synthetic two-row CSV; UI reported two overlapping days and rain/temperature bias, MAE, and RMSE | Same rows, metrics, and local-only disclosure | Parity |
| Field boundary import and HLS sampling | Imported a synthetic polygon; generated 12 in-field sites; two of four scenes returned paired clear values for all 12 sites | Same status, dates, and sample statistics | Parity |
| SoilGrids and climate context | SoilGrids UI showed 24.0% clay, 15.0 g/kg organic carbon, and pH 7.3, each based on 15 valid cells; POWER history covered 2001–2025 | Same rendered values and history | Parity |
| NASA map | Switched all 10 map layers; every selected layer loaded NASA GIBS tiles; moved the MODIS NDVI timeline back one month and restored the latest month | Same layer IDs, active states, and timeline dates; NASA tile availability is live | Parity |
| ICASA weather export | UI reported 3,652 NASA POWER daily rows for 2016-10-01 through 2026-09-30 | Same row count and range; downloaded `.WTH` was inspected and contained the NASA weather header and 3,652 daily rows | Parity |
| Offline evidence brief | Generated the rules-based brief from the current profile and loaded observations | Same rendered brief | Parity |
| NASA archive/context panels | HLS point, HLS CMR, NEX-GDDP-CMIP6, ECOSTRESS, NISAR, EONET, and GIBS fire context rendered matching results | Same current results | Parity |

The rendered planner, soil/climate section, field-sample section, and generated brief matched exactly between the two pages. The browser reported no JavaScript console errors during the exercised workflows. Map tiles from NASA GIBS were loaded as 256 × 256 images on both origins.

## Current production recheck — 7 October 2026

Netlify’s deploy dashboard showed production published from `codex/internal` at `e900538`. The current local validation branch is `review/validation-2026-10-07` at `abfa35c`; the application, server, Netlify function, and deployment configuration files have no changes relative to `e900538`.

The local production build passed with Node.js 24.19.0 and pnpm 11.19.0. All five generated JavaScript and CSS assets returned HTTP 200 from Netlify and had identical SHA-256 hashes:

| Asset | SHA-256 |
| --- | --- |
| `index-C0FSo0-v.js` | `b2e18670d74f76970c578e9160cf029b8ef9d17f8a49051722ba7b5ad9b51f5f` |
| `NasaMap-BOoKoN7i.js` | `831b57badb21e51fafd7a8096090b10aa6dca3dfaccf14637eff3935cdc57872` |
| `map-vendor-BX3nkbSu.js` | `6db80f66f20f5de4820eaf0bb5faf2b3e1f7bad8f0bbe27dc4bf25615da0d25b` |
| `index-l0nNY3NV.css` | `7443d533a0592075ef614a2f434f334085a0f14e252d1d147d9db433d7d80238` |
| `map-vendor-CIGW-MKW.css` | `fcd9fbeec3e87013f776847f0e76395d4d7eba07d982964933a41bd07503e6fe` |

The raw HTML response is not byte-identical: Netlify inserts its hosting disclosure comment and HUD script. The page title, application metadata, root mount, and asset references otherwise match the local build. Live checks returned HTTP 200 from `/` and `/healthz`, `{"status":"ok"}` from the health route, `{"available":false}` from `/api/advisor`, and HTTP 400 for invalid POWER coordinates. The missing AI key disables generative Q&A in both environments; the offline evidence brief remains available.

## Follow-up production fingerprint check — 7 October 2026

At workspace checkpoint e900538, the local build’s HTML entry point and all four JavaScript/CSS files referenced by that page were compared with the public Netlify site. Each file had the same SHA-256 hash locally and at the hosted URL. The deployed app source had not changed between the deployment commit 9ac05a5 and e900538; the later commit updated the parity record and functional-test harness. The public health route returned HTTP 200. This fingerprint check confirms the served front-end files; the workflow table above records the interactive behavior tested in the earlier comparison.

## Availability and limits

- The advisor endpoint reports `available: false` on both origins because `OPENAI_API_KEY` is not configured. The offline evidence brief is available and worked on both; enabling generative Q&A requires configuring that server-side secret.
- HLS, CMR, SoilGrids, NEX, POWER, EONET, and GIBS are live external services. Their availability and data freshness can change independently of FieldShift; the comparison verifies behavior and results observed during this run.
- Synthetic CSV rows are processed in the browser and the interface confirms raw station rows are not sent to FieldShift, NASA, or AI. The synthetic polygon remains in the browser; only the bounded sample coordinates are sent when the user explicitly starts NASA HLS sampling.

## Harness correction

The functional suite previously configured the Vite test server with port `0`, which Vite resolves to its default development port and can collide with an already-running local app. The suite now asks the operating system for an available loopback port, releases the probe socket, and starts Vite on that explicit port. This preserves the user's running app and makes the route-parity check reliable in an active development session.
