# FieldShift · continuation checkpoint

**Saved:** 30 September 2026 (Asia/Tashkent)  
**Resume objective:** bring FieldShift to a NASA Space Apps-ready demo: keep the React experience polished, strengthen useful NASA-backed evidence with honest limits, and keep improving the pitch independently until the team can weigh in. Continue from this verified checkpoint and choose NASA integrations for decision value, not API count.

## Workspace and preview

- React + TypeScript app: this folder; production bundle: `dist/`.
- Preview URL: `http://localhost:4177/#top` for the latest per-site HLS build. The updated server is running in the current desktop session and will stop when the computer shuts down. Port 4176 was left untouched; restart from this folder if needed.
- This folder is not a Git repository. Source, docs, and `dist/` are saved as files, but there is no Git commit.
- Pitch deck: `../FieldShift_NASA_Space_Apps_Pitch_v8.pptx` - latest 8-slide deck, English slide text, Uzbek speaker notes, and cited sources. Its visual HLS evidence is a dated 29 September snapshot; speaker notes record the 30 September failed local API refresh. Deck versions v3-v7 are preserved.
- Judge prep: `../FieldShift_Judge_Brief_UZ_EN.md` — short English pitch, Uzbek cue lines, live-demo route, NASA source map, and evidence-safe answers to likely questions.
- Deck source for future editing: `../../work/fieldshift-pitch-v8-build/edit_deck_v8.mjs`; final rendering and validation are beside it. It imports v7 and preserves both embedded chart workbooks from the source deck.
- Portable checkpoint bundle: `../FieldShift-checkpoint-2026-09-30-v16.zip` (manifest lists file checksums; includes the exact-pin NASA POWER fallback source, updated judge-scorecard crosswalk, v8 deck source, research documents, validation evidence, and current React build). v15 remains preserved as the previous checkpoint.
- `.env` was absent when the preview server restarted. The offline evidence advisor works; optional generative AI is not configured. Keep credentials server-side.

## Product work already in place

- Polished React field-planning workspace with NASA POWER climate context and normal comparison, FAO-56 reference ET₀, NASA GIBS map/timeline layers, rotation pathways, and downloadable evidence briefs.
- NASA HLS point NDVI/NDMI sampling and user-drawn/GeoJSON field boundaries with up to 12 systematic sample sites. Field view now expands to the returned per-site paired values by date; Markdown and GeoJSON exports preserve the site rows, WGS84 coordinates, and paired nulls. Numeric NASA results are matched to returned WGS84 locations before assigning them to a site. Field summaries report sample-site medians/IQRs, not complete raster coverage or area-weighted field estimates.
- NASA CMR metadata cards for HLS, ECOSTRESS, and NISAR; NEX-GDDP-CMIP6 two-model scenario context; optional SoilGrids and station CSV comparison; NASA POWER ICASA export; offline-first advisor.
- Method limits, attribution, sources, and demo flow in `PRESENTATION.md`, `NASA_DATA_ROADMAP.md`, `ROTATION_EVIDENCE_AUDIT.md`, and `README.md`.
- Added a bilingual, live-data-aware 90-second judge tour in the app header. Its three links jump to current NASA POWER climate, the selected pathway, and NASA observation evidence; values and HLS freshness language follow the loaded state.
- Updated its English and Uzbek satellite stop to explain that SMAP L4 is 9 km model-assisted regional context and that POWER root wetness is a separate model signal, not a field probe.
- HLS archive cross-check now links NASA's official product-status page and explains its conditional 1.7-day nominal latency without presenting it as an explanation for the observed CMR/ImageServer date mismatch.
- The long-term NASA POWER card now has an exact-coordinate offline fallback for the default Tashkent demo point. It restores annual values from the verified embedded chart workbooks, marks them VERIFIED SNAPSHOT with the 29 September date, adds provenance to advisor/export data, and never feeds the daily climate panel or crop ranking.
- Added an NSIDC-backed soil-moisture explainer across the research roadmap and judge materials: SMAP L4 browse imagery, POWER MERRA-2 `GWETROOT`, and optional SoilGrids remain distinct signals; the SMAP 9 km grid and active 2026 reprocessing notice are explicit. Numeric SMAP remains a future Earthdata-authenticated, quality-flagged route.

## Latest implementation and verification
- Rotation pathway cards show a per-score breakdown for water fit, crop diversity, and rotation balance, including raw values and the 30–90 clamp. Explanations expose water access, demand class, NASA POWER rain–ET₀ deficit, heat threshold, soil adjustment, known botanical families, legume/cover bonuses, and family-repeat penalties. Optional salinity fit is a separate 0–100 index with FAO-reference crop coverage. Build soil ranks by crop-family diversity as a proxy only; no soil-health change is estimated. The selected phase horizon is a planning view; repeated phases beyond a source-reported sequence are projections, not trial outcomes.
- Source audit: the Khorezm study reports a cotton/cover-crop/cotton system but does not identify the cover-crop species; the UI now says “winter cover crop” and leaves its botanical family unknown. Karshi NT1 conflicts internally: the abstract/methods list chickpea while the crop-year results table records barley. The app provisionally follows the crop-year table and surfaces the discrepancy. Karshi and Tashkent treatments combine crop sequences with tillage and residue practices, and the Khorezm experiment also varies nitrogen and irrigation; pathway copy now states that the studies do not isolate sequence effects.
- Added `ROTATION_EVIDENCE_AUDIT.md` with a source-by-source treatment summary, the NT1 discrepancy, product claim boundaries, primary links, and English/Uzbek judge answers.
- Pathway cards now use a standalone selection button and a separate research-source link; no anchor is nested inside the card button. Button names announce whether a pathway is selected or available to select.
- Downloadable Markdown and GeoJSON exports now carry the selected pathway score rationales and scale limits. The Markdown brief states the Build soil proxy limit; GeoJSON also includes salinity coverage on the planning-point feature.

- NASA HLS point/field responses now distinguish completed scenes with no valid paired pixel from failed or incomplete requests. Incomplete results are not cached; complete results may be cached. UI, advisor context, and evidence brief use the explicit statuses and counts.
- Added NASA POWER Monthly annual climate history (2001–most recent completed year), a same-origin backend route, unit-checked annual aggregation, and an interactive dual-chart card for precipitation and mean temperature. The display, evidence brief, GeoJSON, and optional AI evidence context include the trends with explicit limits; climate-history values do not alter crop ranks.
- Added an exploratory 2001–2020 modified-z rainfall review screen (median/MAD; absolute score above 3.5) for potential values to check against station data and NASA POWER release notes. Flags do not establish errors; flagged values stay in the chart, OLS slope, AI evidence context, local brief, and GeoJSON.
- Point sampler: up to four time-spread scenes, two concurrent requests, 14-second per-scene timeout. Field sampler: up to four scenes, two concurrent requests, 18-second per-scene timeout.
- Live POWER Monthly point result at 41.3, 69.24: 25 complete years (2001–2025), +0.28 mm/year precipitation and +0.138 °C/decade annual mean temperature by descriptive OLS. The API reports monthly precipitation in mm/day; the endpoint multiplies by days per month and includes only complete 12-month years. Rain (~0.1° GPM IMERG) and temperature (~0.5° × 0.625° MERRA-2) have different native grids. These slopes are not significance tests, climate attribution, forecasts, or crop-impact estimates.
- NASA HLS candidate discovery now intersects image-service raster names with spatially filtered NASA CMR granules before scene selection. This removes neighboring tile IDs returned by the ImageServer for the same coordinate. The index parser explicitly rejects blank strings and `NoData` so they cannot become false zero measurements.
- Latest live point refresh at 41.3, 69.24: one paired L30 observation, 2026-06-10 (NDVI 0.536296, NDMI 0.243368). Four scenes checked; one returned a paired pixel and three returned no valid pair; zero scene or sensor-catalog failures. An earlier refresh on 29 September returned two paired observations (10 June and 25 May), so scene availability varied between requests. The v7 deck shows the latest 1-of-4 result and identifies 25 May as a pair returned by an earlier refresh. The latest point remains 111 days old on 29 September 2026, so present it only as archive context, not current crop status. A separate L30 identify for 2026-06-11 returned NoData at the pin.
- Fresh cache-bypass recheck (29 September 2026): a point ~0.2 m from the default coordinate again returned only the paired 2026-06-10 L30 observation, with three of four candidate scenes returning no paired pixel and zero request failures. The 111-day age and ARCHIVE label remain appropriate; the nearby point was used to avoid relying on an earlier exact-coordinate cache entry.
- 30 September local preview refresh: `/api/hls-sample?latitude=41.3&longitude=69.24` and `/api/power-climate-history?latitude=41.3&longitude=69.24` both returned HTTP 502. This confirms failure to obtain data through this preview run, not an outage at NASA. No newer observation or climate-history range was verified. The last confirmed HLS point (10 June) is 112 days old on 30 September; use as ARCHIVE only. NASA's HLS page states a nominal 1.7-day delivery latency when all Level-1 and auxiliary inputs arrive; that conditional figure does not explain the catalog mismatch.
- Current live field-route check used a synthetic ~0.42 × 0.40 km rectangle near the default Tashkent demo pin, not a verified farm. It returned one clear paired date (2026-06-10), with all 12 systematic sites valid: NDVI median 0.4034 (IQR 0.2711–0.6377), NDMI median 0.2165 (IQR 0.0785–0.2942); 3 other selected scenes had no paired pixel, with zero scene/catalog failures. This is a 111-day-old sample-site result, not current crop status or a full-field estimate.
- Per-site audit: a locked-scene NASA Identify probe returned 12 results with 12 matching WGS84 locations. The route preserved all 12 June 10 paired site values in request order. A checked April scene had NDVI `NoData` with numeric NDMI, so both fields remain null to preserve paired-index semantics. Reproducible probe: `../../work/fieldshift-pitch-v7-build/hls_field_live_probe.mjs`.
- A previous Esri Identify response confirmed the service may return `value` plus `processedValues`; a `NoData` result at one coordinate was a real no-data response, not enough to infer a broken schema.
- NASA HLS-VI is a researched future option: the authenticated task route is not connected to the app. On 29 September, the anonymous AppEEARS catalog and product metadata confirmed HLSL30_VI.020 / HLSS30_VI.020 NDVI/NDMI layers and their fill/scale metadata; its quality endpoint exposes no QA association for those VI products. The base HLS products expose Fmask as a decoded quality bit field. `work/fieldshift-pitch-v7-build/appeears_hls_metadata_probe.mjs` reproduces that read-only metadata audit. NASA's HLS-VI guide says the VI processing masks clouds, shadows, and adjacency, and the product XML points to the original QA raster for further screening. An Earthdata Login is required to submit extraction tasks; the current public ImageServer remains the anonymous runtime path. A separate live NASA LP DAAC folder check showed no HLS-VI ImageServer service, only the two base L30/S30 services.
- Created deck v8 at `../FieldShift_NASA_Space_Apps_Pitch_v8.pptx`. It preserves the v7 8-slide visual design and appends the 30 September refresh outcome and NASA HLS conditional latency source to the HLS speaker note. Package integrity, slide layout, both native chart workbooks, font policy, first-party Artifact Tool import, and final 8-slide montage checks passed. Native PowerPoint opening was not verified.
- Latest pnpm build succeeded with TypeScript compilation and Vite 6.4.3 production bundling via the runner config loader, generating dist/assets/index-BJMxpDUv.js, dist/assets/map-vendor-SUIWnIc-.js, dist/assets/map-vendor-CIGW-MKW.css, and dist/assets/index-By6m8r8f.css. The rebuilt app page and its current JavaScript and stylesheet assets return HTTP 200 from port 4177.
- Latest server on port 4177 returns the production app and references the current JavaScript/CSS assets; the earlier port 4176 was left untouched. A fresh visual browser review remains pending because computer-use authorization for Chrome was denied. The live HLS API route itself returned HTTP 200 and 12 matched site rows for the synthetic sample.
- The field-boundary API was live-rechecked after the CMR/tile filter: 1 of 4 scenes had 12/12 valid sites; the other 3 had no paired pixel, with no scene or catalog failures. This used only the synthetic rectangle noted above, not a team farm. No formal test suite was run. Browser screenshot review could not be completed because desktop computer-use authorization for Chrome was denied; no alternate UI automation was attempted.
- Verified the new rainfall screen live: Tashkent shows no potential review flags; Khorezm marks 2021 (475.6 mm, modified z +12.07) and 2025 (617.1 mm, +16.53). The Khorezm warning, reference median/MAD, and NASA POWER release-guide link render in the card. The same review summary is included in advisor evidence, the offline brief, and GeoJSON.
- AppEEARS product metadata probe succeeded without credentials: API catalog HTTP 200, 187 product entries, both HLS-VI L30/S30 products available; NDVI/NDMI are 30 m int16, fill -19999, scale 0.0001. The HLS-VI quality endpoint reports no associated QA layers; the original HLS Fmask endpoint returns decoded bit-class metadata. No field pixels or authenticated tasks were requested.
- Rebuilt the portable checkpoint at `../FieldShift-checkpoint-2026-09-30-v16.zip`. The bundle includes the current React source and production build, the verified POWER snapshot's source workbooks, judge brief with the five-criterion rehearsal crosswalk and exact-pin fallback wording, research documents, decks v3-v8, deck edit/finalization scripts, NASA probes, validation receipts, and slide renders. `.env`, `node_modules`, and `.git` are excluded. The packager round-trips and SHA-256 checks every archived file and writes an archive checksum sidecar.

## First steps on resume

1. Open the browser preview at `http://localhost:4177/#top`. If the server stopped during shutdown, restart it using the commands below, then refresh; the page re-fetches current NASA data.
2. At the exact Tashkent demo pin, the POWER 2001–2025 card falls back to a dated VERIFIED SNAPSHOT if its live monthly request fails. It has no rainfall-review flags and remains independent of the rotation ranking. Other coordinates do not receive this fallback.
3. Confirm the rainfall review state after restart. At the candidate Khorezm point (41.55, 60.63), the screen flags 2021 (475.6 mm, modified z +12.07) and 2025 (617.1 mm, +16.53). POWER Daily and Monthly totals match within 0.3 mm, but there is no station validation and the HLS point request timed out; see NASA_DATA_ROADMAP.md.
4. Keep the Tashkent point sample labeled ARCHIVE because its latest paired pixel is 112 days old on 30 September; the 29 September CMR/ImageServer catalog mismatch still needs careful explanation.
5. Field sample is confirmed end-to-end at the API, including per-site rows and paired-null behavior. Do not present the synthetic Tashkent rectangle as a real farm. Recheck with a team-supplied farm polygon or create a clearly labeled Khorezm demo area if useful.
6. Review `PRESENTATION.md` against live app behavior. Recheck NASA API routes before presenting; the 30 September local preview returned HTTP 502 for HLS and POWER history.
7. Continue targeted NASA data research and gather the team's pitch/product feedback; add new integrations only when they improve a farm decision or the evidence trail.

## Start the local preview

From this folder in PowerShell:

```powershell
pnpm build
$env:PORT = '4177'
& 'C:\Users\Lenovo\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --env-file-if-exists=.env server/index.mjs
```

Open `http://localhost:4177/#top`. Do not put NASA or AI credentials in frontend code.








