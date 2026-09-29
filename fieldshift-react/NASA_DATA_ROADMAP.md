# FieldShift · NASA data research and build roadmap

**Research snapshot:** 29 September 2026  
**Product:** React + TypeScript field-planning workspace with a small Node data proxy  
**Purpose:** Make the NASA Space Apps story scientifically credible, visually clear, and ready for a careful live demonstration.

## Product thesis

FieldShift turns scattered climate, Earth-observation, soil-context, and regional crop-rotation evidence into a transparent way to compare possible crop sequences. It is a decision-support prototype: its rankings are heuristics, not a yield model, agronomic prescription, or field diagnosis.

The strongest judging story is not “we use every NASA API.” NASA offers many services, and indiscriminate API-counting weakens the science. The stronger claim is that each dataset is matched to a specific question, native resolution, date, and uncertainty.

## What the prototype currently connects

| Source | Role in FieldShift | Honest interpretation |
|---|---|---|
| NASA POWER Daily + Climatology | Daily weather and solar context, rainfall history, local normals, heat/VPD summaries, and a FAO-56 reference ET estimate | Gridded weather/reanalysis products, not a farm weather station or irrigation requirement. POWER exposes original parameter grids and an agriculture community; its daily API accepts up to 20 parameters per point request. [POWER Daily API](https://power.larc.nasa.gov/docs/services/api/temporal/daily/) |
| NASA POWER Monthly | Completed annual rainfall and mean-temperature history since 2001, plus descriptive linear slopes | Annual precipitation is rebuilt from monthly mean daily `PRECTOTCORR` rates × calendar days; annual mean `T2M` is day-weighted. Only full years with 12 paired months are included. The two parameters use different native grids; regression slopes have no significance test and imply neither attribution nor crop impacts. [Monthly API](https://power.larc.nasa.gov/docs/services/api/temporal/monthly/) · [Data-source resolutions](https://power.larc.nasa.gov/docs/methodology/data/sources/) |
| NASA GIBS | Interactive map layers and a monthly MODIS vegetation timeline | Browse imagery at each product’s native scale. Tile colors are not point-sampled numeric data. [GIBS access basics](https://nasa-gibs.github.io/gibs-api-docs/access-basics/) |
| NASA HLS L30 + S30 ImageServers + CMR | Cloud-screened, paired 30 m single-point observations and field-boundary sample-site summaries; separate latest point-intersecting granule metadata; global ImageServer time extents | ImageServer identify returns the catalog items and raster IDs used for sampling. The field result summarizes up to 12 interior sites, not every field pixel or area-weighted coverage. CMR tile metadata still does not establish pixel clarity/validity, and ImageServer time extents are global service metadata. [HLS products](https://hls.gsfc.nasa.gov/data-products/) · [CMR API](https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html) · [ImageServer identify](https://developers.arcgis.com/rest/services-reference/enterprise/identify-image-service/) |
| NASA NEX-GDDP-CMIP6 public COG subset | Cell-level SSP2-4.5 and SSP5-8.5 temperature-threshold context | The interactive crossing-year subset currently uses two GCMs, GFDL-CM4 and GISS-E2-1-G, on a roughly 25 km cell. It is not the full NEX ensemble or a local forecast. NASA’s complete archive is daily, 0.25°, spans four Tier-1 SSPs, and is about 38 TB; NASA NCCS supports spatial and temporal NetCDF subsetting. [NEX archive and subset guide](https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/) |
| NASA CMR / NISAR SME2 provisional archive | Reports whether a matching NISAR product footprint exists | Metadata coverage only. This build does not retrieve or show a NISAR soil-moisture value; the product remains provisional and needs Earthdata Login to download. |
| NASA CMR / ECOSTRESS PT-JPL ESI v003 | Reports the latest 70 m global tile footprint intersecting the selected point | Public archive metadata only. FieldShift does not download/sample the ESI raster; pixel QA, clouds/no-data, and instantaneous-overpass meaning must be handled before presenting values. Raster access requires Earthdata Login. |
| NASA EONET | Curated event metadata for a broad nearby region | Regional situational context, not a farm alert. “No match” does not mean “no hazard.” [EONET API](https://eonet.gsfc.nasa.gov/docs/v3) |
| ISRIC SoilGrids WCS | Optional neighborhood summary of modeled 0–5 cm soil properties | A global model backdrop, not a field lab test; it does not overwrite the farmer’s soil inputs. |
| OpenAI Responses API (optional) | Explains already-loaded, validated indicators in a structured brief | The AI key is server-side and the application falls back to a local rules-based brief. The current demo has no configured API key, so do not present generative AI as active. |

The climate panel also includes a browser-local weather-station comparison: a user-selected CSV is matched by UTC date against the already-loaded POWER daily series, with bias, MAE, and RMSE shown for rain and mean temperature. Files are size/row bounded, validated against a downloadable template, and never sent to the app server, NASA, or the optional AI layer. This is an exploratory point-versus-grid comparison, not a certification or claim that either data source is ground truth. NASA's PRUVE is relevant validation context for comparing POWER with in-situ observations. [NASA PRUVE overview](https://ntrs.nasa.gov/citations/20240008485)

The user can also request a 1-, 5-, or 10-year NASA POWER Agroclimatology ICASA `.WTH` file for the loaded point. POWER generates the crop-weather file directly, including its standard weather columns and site metadata; the client validates the response header/date-row count and bounds the time and payload before download. NASA states ICASA daily responses use Local Solar Time (LST), unlike FieldShift's UTC analysis series. This is a weather-input export, not a crop simulation: crop cultivar, planting dates, soil profile, and management must still be supplied and locally checked. A live probe for the Tashkent demo point returned a valid ICASA response. [POWER ICASA format and time-standard notes](https://power.larc.nasa.gov/docs/services/api/temporal/daily/) · [NASA ICASA/AG community](https://power.larc.nasa.gov/docs/methodology/communities/)

NASA POWER also documents agriculture-focused parameters and ICASA output. For a future crop-calendar workflow, first verify exact parameter definitions, time standards, grid resolution, and local validation; adding parameters by name alone does not make a product agronomically calibrated. [POWER agriculture community and parameter documentation](https://power.larc.nasa.gov/docs/methodology/communities/)

The UI now adds a separate POWER Monthly annual-history panel to connect the recent 12-month snapshot to longer retrospective context. A live 29 September 2026 request for the demo point returned complete years **2001–2025** (25 paired years), an OLS precipitation slope of **+0.28 mm/year**, and an OLS annual-mean-temperature slope of **+0.138 °C/decade**. These are descriptive grid-series fits only. The API's monthly `PRECTOTCORR` is in `mm/day`; the server checks the reported units, multiplies rates by days in each month, and omits incomplete years instead of silently filling gaps. A UI preview confirmed the chart and labels render after the existing monthly-rain chart. The endpoint is same-origin, uses a 25-second upstream timeout, a 24-hour memory cache, bounded payload parsing, and a per-client request cap. [NASA Monthly and Annual API](https://power.larc.nasa.gov/docs/services/api/temporal/monthly/) · [NASA POWER data sources and grid resolution](https://power.larc.nasa.gov/docs/methodology/data/sources/)

## Freshness finding to show honestly

As of **29 September 2026**, NASA CMR returns S30 granule `HLS.S30.T42TWL.2026268T061631.v2.0` dated **25 September** and L30 granule `HLS.L30.T42TWL.2026265T060443.v2.0` dated **22 September** for the demo tile. Public numeric ImageServer metadata reports global service time extents ending **25 July (S30)** and **22 July (L30)**. This is an observed mismatch between CMR tile metadata and the current numeric ImageServer catalog; it does not establish the cause, guarantee a clear pixel, or make the newer CMR granules point measurements. The ImageServer identify response also returned adjacent MGRS tile names for the demo geometry. Scene discovery now intersects one-year, spatially filtered CMR granule names with ImageServer raster IDs before selecting the four scenes, so those adjacent-tile records cannot enter the sample. An earlier live point sampler at 41.3, 69.24 returned two paired L30 observations from the four-scene search: the latest is **10 June 2026** (NDVI **0.536296**, NDMI **0.243368**) and the previous is **25 May 2026** (NDVI **0.666825**, NDMI **0.291176**). Two scenes returned no valid paired pixel; zero scene or catalog requests failed. A later refresh of the same four-scene query returned only the 10 June pair; three scenes had no valid pair and zero requests failed. Scene availability varied between requests without changing the latest paired observation. The deck's two-of-four figure is its dated capture snapshot; read live counts from the app. On 29 September the latest observation is **111 days old**, so both values are archived context, not current crop status. The field-boundary endpoint was also checked with a synthetic ~0.42 × 0.40 km rectangle near the demo pin: one of four matched scenes (10 June) yielded paired values at all 12 systematic sites (NDVI median **0.4034**, IQR **0.2711–0.6377**; NDMI median **0.2165**, IQR **0.0785–0.2942**); three scenes had no valid paired pixels and zero scene/catalog requests failed. That synthetic polygon is not a verified farm boundary, and the 111-day-old values are archived sample-site context rather than crop diagnosis or a field-area estimate. NASA describes nominal HLS delivery latency as about 2–3 days; its data-status page reports 1.7 days when all Level-1 and auxiliary atmospheric inputs are available. Keep the catalog/service disagreement visible and say when the API did not return a numeric sample. [NASA HLS access and latency](https://hls.gsfc.nasa.gov/data-access-and-tools/) · [NASA HLS live data status](https://hls.gsfc.nasa.gov/hls-data/) · [NASA CMR Search API](https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html) · [Esri Identify operation](https://developers.arcgis.com/rest/services-reference/enterprise/identify-image-service/) · [S30 ImageServer metadata](https://gis.earthdata.nasa.gov/portal/rest/services/nasa_lp_daac/HLSS30_v2_Service/ImageServer?f=pjson) · [L30 ImageServer metadata](https://gis.earthdata.nasa.gov/portal/rest/services/nasa_lp_daac/HLSL30_v2_Service/ImageServer?f=pjson)

The selected Tashkent point also intersects an `ECO_L4T_ESI` v003 tile dated **13 July 2026** in NASA CMR. ECOSTRESS PT-JPL ESI is an instantaneous, model-derived actual-to-potential evapotranspiration estimate at nominal 70 m. The app shows the date and granule as archive-coverage metadata only: no ESI pixel was sampled, so the app does not call this a water-stress value or field diagnosis. Accessing the granule requires Earthdata Login. A safe next step is an explicit, user-authorized Earthdata workflow that samples the QA layer together with ESI and reports valid-pixel coverage. [NASA ECOSTRESS data and products](https://ecostress.jpl.nasa.gov/data) · [NASA ECOSTRESS v003 dataset](https://data.nasa.gov/dataset/ecostress-tiled-evaporative-stress-index-pt-jpl-instantaneous-l4-global-70-m-v003)

This is a useful demonstration of scientific quality control: FieldShift exposes the observation date and age instead of implying a live crop-health reading.

## Highest-value next steps

### P0 · Before the live pitch

1. Start on a known demo location whose NASA feeds return promptly; keep a second location ready in case one catalog has no clear HLS pixels.
2. Show recent NASA POWER rainfall beside its 2001–2020 normal. In the satellite section, show a dated clear HLS point pixel only if the live API returned one; otherwise report the selected scene count and request-failure count, then compare the separate NASA CMR tile catalog with numeric ImageServer global time extents. Never call unsampled granules point measurements.
3. Compare the four transparent rotation pathways and open “How the scores are formed.” Explain that each phase is a crop step and the score is a heuristic.
4. Generate the local brief. Show its dates, source links, and limitations. The AI panel is intentionally marked unconfigured unless a server key is supplied.
5. If the latest clear HLS point pixel is older than 30 days, call it archived context. If point sampling returns no clear pixel or times out, say no numeric value was available during the demo. State the CMR/ImageServer freshness mismatch only when the live catalog check shows it, then continue with NASA sources that did load.
6. Show the ECOSTRESS CMR tile date only as evidence that an archive tile intersects the point. Say plainly that no ECOSTRESS pixel was read and that its instantaneous 70 m model estimate needs Earthdata authentication and QA-aware sampling before use.
7. If the team has a quality-controlled weather-station CSV, use the local POWER comparison and explain sample count, daily UTC matching, and the point-versus-grid caveat. If not, show the template and explain the validation method without inventing results.
8. Demonstrate the POWER AG ICASA export as a reproducible bridge into crop-weather model workflows. Name the chosen 1/5/10-year date range and state that POWER returns ICASA in local solar time; do not imply FieldShift itself ran a calibrated crop simulation.

### Guided live pitch

Implemented 29 September 2026: the app header opens a three-stop, 90-second judge tour with English narration and Uzbek speaker cues. It uses the selected pathway and current POWER/HLS states, labels the 30 m point sample age, and jumps directly to climate, rotation, or Earth-observation panels. Keep reading live dates and availability from the app; the script makes no unsupported pixel or yield claim.

### P1 · Make observations field-aware · sample-site MVP implemented

Farmers can draw or import one WGS84 GeoJSON polygon. FieldShift selects up to 12 systematic sites inside the boundary and returns per-date sample-site median and interquartile range for paired cloud-screened HLS NDVI/NDMI, plus valid-site counts. The boundary remains in the browser; only those point coordinates are sent to NASA through the same-origin proxy. A site count is not a valid-pixel count or percent area, and the summary is not an area-weighted estimate. NASA CMR granules returned for the point or field bounding box are now intersected with the ImageServer's identify catalog before raster IDs are selected. This avoids including neighboring-tile catalog rows that the numeric ImageServer returned for the demo geometry. Blank pixel strings and `NoData` sentinels are rejected as missing values, not converted to zero. The UI and exports label the sample design and its limitation explicitly.

**Live route check (29 September 2026):** a synthetic ~0.42 × 0.40 km rectangle around the default Tashkent demo pin produced 12 systematic sample sites. The spatial CMR query identified the `T42TWL` granules; four matching ImageServer scenes were sampled, one yielded paired clear values at all 12 sites (2026-06-10), three returned no paired pixel, and zero scene or sensor-catalog requests failed. For the single valid date, sample-site NDVI median was **0.4034** (IQR **0.2711–0.6377**) and NDMI median **0.2165** (IQR **0.0785–0.2942**). This synthetic geometry is not a verified farm boundary, and the 111-day-old observation is archive context. It demonstrates a successful NASA route and 12 valid point samples only; it is not current crop status, a full-field raster summary, an area-weighted estimate, or a local agronomic recommendation.

NASA also distributes the HLS-VI product, which provides precomputed 30 m NDVI, NDMI, and additional vegetation indices with a per-pixel Fmask QA layer; the L30 and S30 index equations use sensor-specific source bands. This is a good next candidate for verifying FieldShift's derived index values and building a QA-aware authenticated sampling option. The COG distribution requires a free Earthdata Login, so it is not an anonymous fallback for the current public ImageServer flow. The current sampler only reports scene cloud metadata and per-pixel cloud-masked results; it does not claim a field-wide clear-pixel percentage. [NASA HLS-VI product documentation](https://hls.gsfc.nasa.gov/data-products/) · [HLS-VI User Guide](https://lpdaac.usgs.gov/documents/2088/HLS_VI_User_Guide_V2.pdf) · [HLS data access and login requirements](https://hls.gsfc.nasa.gov/data-access-and-tools/)

Follow-on: preserve per-site values for inspection and consider authenticated NASA AppEEARS/COG workflows for true polygon pixel coverage and QA-aware area statistics.

The current HLS ImageServer workflow is an efficient public point-sampling path. NASA’s AppEEARS supports polygon/area subsets and returns associated quality information, but submitting requests requires a NASA Earthdata Login. If FieldShift adopts that route, add an explicit opt-in, a server-side credential/token design, storage/retention rules, and a clear login requirement; never place a password or long-lived token in browser code. [AppEEARS area API tutorial](https://git.earthdata.nasa.gov/projects/LPDUR/repos/appeears-api-getting-started_r/browse/AppEEARS_API_Area.html)

### P2 · Upgrade climate scenarios from two models to an ensemble

Use NASA NCCS THREDDS NetCDF Subset Service to request only a small local bounding box, seasonal variables, historical baseline, future periods, and a selected group of NEX models. Begin with a manageable ensemble and SSP2-4.5 / SSP5-8.5; report median and 10th–90th percentile spread, missing-model counts, and the baseline. Cache results by field geometry, period, variable, scenario, and model set. Avoid downloading the archive wholesale.

**Endpoint probe (28 Sep 2026):** The official NASA NCCS page documents this subsetting workflow, including latitude/longitude and time bounds, but a seven-day, single-point `pr` NetCDF3 request to `ds.nccs.nasa.gov` did not establish a response within the client timeout. No ensemble values were inferred from that failure. Retry with a short time window and an alternate documented delivery route before implementing a live ensemble; NASA NCCS also warns that TDS requests can exceed server limits and recommends reducing spatial/time extents.

Do not convert scenario values into crop-yield predictions. They are long-term climate-risk context. A useful first seasonal summary is growing-season temperature and precipitation change relative to a defined historical period.

### P3 · Calibrate crop pathways locally

Keep scoring inputs visible: crop-demand assumptions, preceding family, soil and water settings, climate terms, salinity reference coverage, and farmer-selected priority. Implemented 29 September 2026: each pathway now explains its water-fit, diversity, and rotation-balance score, including raw value and clamp, rainfall–ET₀ deficit factor, heat threshold, water access, soil adjustment, known crop families, legume/cover bonuses, and family-repeat penalties. The Build soil setting currently prioritizes crop-family diversity as a proxy; it does not measure soil-health change. Remaining work: calibrate assumptions and priority weights with agronomists and local farm data; weights are not user-adjustable yet.

NASA Harvest research shows Landsat observations can help examine real-world rotation sequences, while the effects vary with weather and crop order. For Uzbekistan, prefer the cited regional field trials already in the prototype and review candidate sequences with local agronomists before making stronger claims. These studies vary tillage, residue, and other management with the rotations, so their outcomes cannot be attributed to the sequence alone. The 2024 Karshi article's abstract/methods identify chickpea in NT1, while its crop-year table records barley; FieldShift follows the table provisionally and exposes the discrepancy. The Khorezm source identifies a winter cover crop but not its species. Do not train a yield model without representative, quality-controlled labels. [NASA Earth Observatory: crop-rotation research](https://science.nasa.gov/earth/earth-observatory/how-to-rotate-crops-154601/)

### P4 · Strengthen the evidence and AI layer

- Implemented: the model returns separate qualitative claims, each tagged with directly supporting evidence IDs. The server rejects unknown IDs and derives the aggregate ID list from the individual claims; the UI resolves each claim to client-rendered source values, dates, scale, and caveats. IDs make provenance reviewable but do not prove semantic entailment. Next, build a small expert-reviewed example set to evaluate attribution and agricultural overreach before enabling a public AI demo.
- Ask the model only to explain an allowlisted snapshot; keep coordinates out of the request and validate input/output schema on the server.
- Keep the no-key offline brief complete and useful. Do not make API-key setup a dependency for the NASA data demo.
- Keep the model ID configurable and validate the returned summary, checks, claim text, and evidence IDs even after Structured Outputs; handle explicit refusals and token-limited incomplete responses without presenting them as valid briefs. The configured default is GPT-6 Luna, selected from the current official API model catalog; actual generation remains inactive until a server-side key is configured.
- Add Uzbek and English interface/brief localization, while keeping units, dates, and source labels consistent.
- Save an exportable GeoJSON/CSV evidence packet alongside the human-readable brief.

### P5 · Production reliability

Add visible timestamps and per-source health states; bound concurrency; apply retries only to idempotent reads; use documented cache lifetimes; retain service errors separately from “no observations”; and show product/collection versions. Track valid pixel counts and the observation age distribution, not just whether a request returned HTTP 200.

## Recommended 90-second judge narrative

> Farmers must choose crop rotations while climate, water, soil, and satellite evidence sit in separate tools. FieldShift brings those signals into one workspace. Pick a field point on the map, compare NASA POWER’s recent climate with its local normal, inspect dated NASA imagery and long-term climate scenarios, then compare locally researched crop sequences against the farmer’s priorities. Every score is explainable and each data source keeps its scale and date visible. The result is a planning conversation starter, not a prescription; a field boundary, soil test, and local agronomist remain essential.

## Claims to keep off the stage

- “FieldShift uses every NASA API” — the project uses a deliberate subset of services and datasets.
- “NASA says this field needs crop X” — NASA supplies environmental evidence; the sequence score is FieldShift’s heuristic.
- “HLS is current” — verify the newest clear-pixel date at the selected location and report its age.
- “NISAR measured this field” — the current card is archive-footprint metadata only.
- “The NEX result is a forecast” — it is a coarse, two-model scenario indicator in the current public COG subset.
- “NDMI measures plant water stress” — it is a spectral canopy-moisture proxy and cannot diagnose cause.
- “AI is analyzing NASA” — generative AI is optional and currently unconfigured in this demo.

## Primary references

- [NASA POWER Daily API](https://power.larc.nasa.gov/docs/services/api/temporal/daily/)
- [NASA POWER agriculture community](https://power.larc.nasa.gov/docs/methodology/communities/)
- [NASA POWER map/DAV quick start](https://power.larc.nasa.gov/docs/tutorials/data-access-viewer/quick-start/)
- [NASA POWER Parameter Uncertainty Viewer (PRUVE) overview](https://ntrs.nasa.gov/citations/20240008485)
- [NASA POWER Daily API ICASA format and time-standard notes](https://power.larc.nasa.gov/docs/services/api/temporal/daily/)
- [NASA HLS v2 data products](https://hls.gsfc.nasa.gov/data-products/)
- [NASA HLS access methods and latency](https://hls.gsfc.nasa.gov/data-access-and-tools/)
- [NASA HLS-VI index overview](https://science.nasa.gov/mission/landsat/hls-vegetation-indices/)
- [NASA NCCS NEX-GDDP-CMIP6 collection and spatial subsetting](https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/)
- [NASA GIBS access documentation](https://nasa-gibs.github.io/gibs-api-docs/access-basics/)
- [NASA AppEEARS area-request tutorial](https://git.earthdata.nasa.gov/projects/LPDUR/repos/appeears-api-getting-started_r/browse/Basic_API/AppEEARS_API_Area.ipynb)
- [NASA Harvest-supported crop-rotation research summary](https://science.nasa.gov/earth/earth-observatory/how-to-rotate-crops-154601/)
- [Karshi rainfed no-till and residue-management field study (2024)](https://www.frontiersin.org/journals/agronomy/articles/10.3389/fagro.2024.1453976/full)
- [Tashkent cotton rotation and tillage field study (2014)](https://dergipark.org.tr/en/pub/ejss/article/73444)
- [Khorezm cotton / winter-cover-crop field study (FAO AGRIS, 2011)](https://agris.fao.org/search/en/records/674867fc7625988a371b20d1)

## Annual rainfall review probe · 29 September 2026

The POWER Monthly endpoint now returns an exploratory review summary with the climate history. It compares every available complete annual precipitation total with the fixed 2001–2020 median and median absolute deviation (MAD), using the modified z-score formula 0.6745 × (value − median) / MAD; absolute scores above 3.5 are marked as potential review flags. This threshold is for screening and the source reference calls such values potential outliers. Annual precipitation can be skewed, so the screen is not a formal quality test and does not prove an error. Values remain included in the chart and descriptive OLS slope. The UI and evidence exports advise comparing a flagged year with a nearby station and NASA POWER's [release history](https://power.larc.nasa.gov/docs/release-guide/), which documents earlier precipitation-sum corrections.

A candidate point near Khorezm (41.55°, 60.63°) returned 162.7 mm for 2024 and 617.1 mm for 2025 from POWER Monthly. The screen flagged 2021 (475.6 mm; modified z-score +12.07) and 2025 (617.1 mm; +16.53) against the 2001–2020 reference. A separate complete-day POWER Daily request returned 162.7 mm and 616.8 mm respectively; the 2025 daily series included one 249 mm day. This cross-check confirms that the monthly aggregation closely matches the daily query, but it is not independent validation: both products are from NASA POWER and there is no station comparison. The HLS point request at this candidate timed out, so Khorezm is not yet a verified full-feature demo location. Use the flag as an investigation example only; keep Tashkent as the default demo pin until a team field boundary, HLS pixel, and local observations are supplied.

Method references: [NIST modified z-score and potential outlier threshold](https://itl.nist.gov/div898/handbook/eda/section3/eda35h.htm) · [NASA POWER release guide](https://power.larc.nasa.gov/docs/release-guide/) · [NASA POWER precipitation methodology](https://power.larc.nasa.gov/docs/methodology/meteorology/precipitation/).

