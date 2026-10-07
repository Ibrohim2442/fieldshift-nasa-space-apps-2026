# FieldShift live demo guide

- **Reviewed:** 7 October 2026
- **Live application:** [fieldshift-nasa-space-apps-2026.netlify.app](https://fieldshift-nasa-space-apps-2026.netlify.app/)
- **Validation evidence:** [Netlify deployment](../validation/NETLIFY_DEPLOYMENT_2026-10-07.md), [local-to-production parity](../validation/END_TO_END_DEPLOY_PARITY_2026-10-07.md)

Live feeds and archive dates change. During a presentation, read values, dates, coverage, and status from the application. The observations below are examples recorded on 7 October, not promises about a later session.

## 45-second pitch

Farmers weigh soil, water, and crop choices while climate and satellite evidence sits across datasets with different scales and dates. FieldShift brings NASA Earth-observation context, farmer-provided field information, and research-informed crop sequences into one planning workspace. It shows where each signal came from, compares rotation options with transparent rules, and keeps missing or older observations visible. Farmers can compare a station CSV locally, create an offline evidence brief, and export a GeoJSON evidence packet. FieldShift supports a planning conversation; it does not predict yield, prescribe a crop, or measure a change in soil health. Its rotation examples come from studies in Uzbekistan, so local research and agronomist review matter, especially outside those study regions.

## Before the demo

1. Open the live application and let its status cards settle before quoting any data.
2. Use the default Tashkent point, 41.30° N, 69.24° E, only as a demonstration location. It is not a surveyed farm.
3. Check the date range and coverage on NASA POWER, and the observation date and age on HLS. State when a feed failed or returned no valid observation.
4. If the app displays a verified snapshot or archive result, name it as dated historical context. Do not present it as a live observation.
5. Use the built-in 90-second judge tour if a guided walkthrough is preferable.

At the 7 October 2026 hosted check, the latest paired HLS point pixel for the demo location was dated 10 June 2026 and labeled 119 days old. Newer NASA CMR granule metadata did not mean FieldShift had sampled a newer clear pixel. Re-read the live app before each event.

## Guided walkthrough

### 1. Climate context

Show the recent NASA POWER status, paired rain-and-temperature coverage, and one climate indicator. Recent daily rainfall and the historical reference use different products and grid sizes; describe the displayed contrast as context, not a like-for-like anomaly. Show the matched-date FAO-56 reference evapotranspiration balance only when its separate input-coverage gate passes. The ICASA weather export uses Local Solar Time, while dashboard comparisons use UTC. A station CSV comparison runs in the browser and keeps its raw rows local.

### 2. Rotation options

Change one farmer input, such as water access or planning priority, and show how the candidate order or score rationale changes. Explain one visible trade-off rather than reading every score. Water fit, crop diversity, and rotation balance are rule-based screening scores capped at 30–90; optional salinity fit is a separate 0–100 screen when a lab ECe value and supported crop response are available. “Build soil” sorts by crop-family diversity as a proxy; it does not estimate soil-health change.

The candidate sequences draw on field studies from Karshi, Tashkent Region, and Khorezm. Those studies also varied management practices such as tillage, residue, irrigation, or nitrogen. Do not attribute their outcomes to crop sequence alone. Outside those settings, show the pathways as examples for discussion, not locally validated recommendations.

### 3. Satellite and field evidence

Open Satellite view, change one map layer or the MODIS NDVI date, and identify the product and date shown. GIBS colors are regional browse imagery, not values sampled at the field pin. A point HLS chart is a dated 30 m pixel. If using a field outline, call it illustrative unless the team has permission to use a real boundary. FieldShift samples up to 12 selected interior sites; the median and interquartile range describe returned sample sites, not full-field coverage or an area-weighted estimate.

Explain the status precisely:

- HLS NDVI and derived NDMI are paired, cloud-screened pixel values. NDMI is a canopy-moisture proxy, not direct leaf-water content or a stress diagnosis.
- NASA CMR results for ECOSTRESS and NISAR are archive-footprint metadata in this prototype; no pixel value is sampled for those cards.
- SMAP L4 and MODIS layers are much coarser than a farm field. A map layer does not replace a field measurement.
- NASA NEX threshold years come from a two-model subset on a roughly 25 km grid cell. They are scenario context, not a local forecast.

### 4. Evidence and exports

Generate the offline evidence brief and point out its dates, source links, score rationale, and local checks. The GeoJSON export records source status and available HLS site observations. Missing or invalid data remain missing rather than becoming zero. The optional generative AI advisor is not configured in the current local and hosted environments; the offline brief works without it.

## Claim boundaries

| Evidence | Say | Do not say |
|---|---|---|
| NASA POWER | Gridded climate context with a reported date range and coverage. | A farm-station reading or, by itself, a crop recommendation. |
| SoilGrids | Regional model context near the selected coordinates. | A field soil test or measured salinity. |
| HLS | Dated 30 m point pixels or selected sample-site summaries. | A continuous field map, full-field survey, or current crop diagnosis. |
| GIBS, SMAP, MODIS, VIIRS, and GPM | Regional imagery or products at their native scales. | A numeric measurement at the selected farm pin. |
| NEX-GDDP-CMIP6 | A two-model, two-scenario subset for a coarse climate grid cell. | A weather forecast or a crop-outcome prediction. |
| Rotation scores | Transparent, uncalibrated comparisons shaped by the entered inputs. | Yield, profit, water savings, or measured soil-health outcomes. |

The HLS point and boundary-sampling routes can return old, incomplete, or no paired pixels. A no-pair result for selected scenes does not establish archive-wide absence. Newer catalog metadata does not prove a usable pixel exists. If a request is unavailable, name the affected feed and continue with evidence that loaded.

## Sources and project evidence

- [NASA POWER Daily API and source timing](https://power.larc.nasa.gov/docs/services/api/temporal/daily/) · [POWER source methodology](https://power.larc.nasa.gov/docs/methodology/data/sources/)
- [NASA HLS products and access](https://hls.gsfc.nasa.gov/data-products/) · [NASA CMR Search API](https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html)
- [NASA GIBS access basics](https://nasa-gibs.github.io/gibs-api-docs/access-basics/) · [NASA NEX-GDDP-CMIP6](https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/)
- [Rotation evidence audit](../data/ROTATION_EVIDENCE_AUDIT.md) · [NASA data roadmap](../data/NASA_DATA_ROADMAP.md) · [validation index](../validation/README.md)
- [NASA submission license recheck](../governance/NASA_SUBMISSION_LICENSE_RECHECK_2026-10-07.md)
