# FieldShift judge brief

- **Reviewed:** 7 October 2026
- **Live application:** [fieldshift-nasa-space-apps-2026.netlify.app](https://fieldshift-nasa-space-apps-2026.netlify.app/)
- **Pitch deck:** [English presentation, version 14](FieldShift_Pitch_v14_English.pptx); refresh dated values before presenting.
- **Use with:** [demo guide](DEMO_GUIDE.md), [NASA data roadmap](../data/NASA_DATA_ROADMAP.md), [rotation evidence audit](../data/ROTATION_EVIDENCE_AUDIT.md), and [validation index](../validation/README.md).

Live NASA values and archive ages can change. Read them from the application during the presentation. The dated validation reports are evidence of checks on those dates, not guarantees of future provider availability. Follow the selected Local Event’s current judging and reuse rules.

## 35-second pitch

Farmers make rotation choices with local soil and water limits, while climate and satellite evidence is spread across datasets with different scales and dates. FieldShift brings NASA Earth-observation context, farmer inputs, and research-informed crop sequences into one transparent workspace. It shows each signal’s source and date, compares rotation options with explainable rules, and exports a source-linked evidence brief. The prototype supports discussion between farmers and agronomists; it does not predict yield, prescribe a crop, or measure soil-health change. Its candidate rotations come from field studies in Uzbekistan, so local evidence and expert review remain essential.

## Challenge fit

| Challenge element | What to show | Evidence boundary |
|---|---|---|
| NASA Earth observations | Show the climate panel, then one dated satellite or map layer. | Products differ in spatial scale, time support, and whether they are observations, model output, or browse imagery. |
| Local soil information | Show farmer-entered soil and water context, then optional SoilGrids context or a measured lab ECe input. | SoilGrids is a regional model; it does not replace a field test. |
| Crop characteristics and farmer priorities | Change one planning input and open a pathway’s score rationale. | Scores are uncalibrated screens, not yield, profit, or outcome predictions. |
| Resilience and soil health | Explain how the tool makes trade-offs visible for local discussion. | It does not measure future soil health, water savings, or climate resilience outcomes. |
| Clear presentation | Use the three-stop tour: climate, rotation rationale, and dated satellite evidence. | Name unavailable or old data and continue only with what loaded. |

This table maps the challenge prompt to prototype evidence; it does not predict a judge’s score or replace event-specific judging criteria.

## Likely questions

### Does NASA choose the best rotation?

No. NASA data provide selected climate context and may contribute to a water-fit screen when valid data and required coverage are available. Farmer inputs and stated priorities also shape the ranking. The score is a transparent heuristic, not a calibrated crop model, yield estimate, probability, or prescription.

### What does each score mean?

Water fit, crop diversity, and rotation balance are capped at 30–90. Optional salinity fit is a separate 0–100 screen and appears only when a quantitative lab ECe input and supported crop-response data are available. The “Build soil” priority sorts by crop-family diversity as a proxy; it does not estimate a change in soil health. The selected pathway exposes its score terms.

### Where do the rotation options apply?

The current candidate library draws on studies from Karshi, Tashkent Region, and Khorezm, Uzbekistan. Outside those study settings, treat the options as comparisons, not locally validated crop suitability. Coordinates and NASA climate context do not establish a crop calendar, seed availability, irrigation plan, or market fit.

The cited field trials also varied management such as tillage, residue, nitrogen, or irrigation. Their measured outcomes cannot be attributed to crop sequence alone. The source record for one Karshi treatment conflicts on whether the crop was chickpea or barley; the app flags that uncertainty. The Khorezm record does not identify the winter cover-crop species.

### Does the satellite value describe the whole field?

No. The HLS point chart is a dated 30 m pixel. The optional boundary workflow selects up to 12 sites and summarizes only returned paired observations. It is not complete raster coverage or an area-weighted field estimate. GIBS map colors, SMAP L4, and MODIS imagery are regional context. A demonstration polygon is synthetic unless the team has permission to use a real boundary.

The HLS sampler applies its configured cloud mask and derives NDMI from the paired scene. NDMI is a canopy-moisture proxy, not measured leaf water or a stress diagnosis. Missing pairs stay missing; a no-data result does not mean zero vegetation.

### Why might an HLS observation be old?

The application displays the date and age so an archive observation is not mistaken for current crop status. In the 7 October hosted check, the latest paired demo-point pixel was dated 10 June 2026 and was 119 days old. CMR also listed newer granule metadata, but FieldShift had not sampled a newer clear pixel. Metadata is not a pixel measurement. Read the live age and scene status during the event; see the [dated deployment evidence](../validation/NETLIFY_DEPLOYMENT_2026-10-07.md).

### How do you handle soil and station observations?

Farmer-provided soil and water context stays explicit. SoilGrids adds modeled neighborhood context only. A local station CSV is compared in the browser against matching NASA POWER dates; the raw rows are not sent to FieldShift or NASA.

### Is the AI advisor enabled?

No. The optional server-side generative advisor is not configured in the current local or hosted environment. The rules-based evidence brief works offline and links to the loaded sources. Do not imply that the brief is an AI answer.

## Scientific details to keep precise

- Recent daily GPM IMERG rainfall and the NASA POWER MERRA-2 climatology reference use different products and grid sizes. Their percentage contrast is not a same-product anomaly.
- FAO-56 reference ET₀ is shown only when sufficient dates have complete weather inputs. It is standard-grass context, not crop water demand or irrigation advice.
- NASA POWER’s GWETROOT is a modeled, dimensionless relative-saturation index for a modeled 0–100 cm root zone. It is not volumetric water content or a field probe.
- SoilGrids values are model predictions summarized from source cells near the selected coordinates, not laboratory measurements.
- NASA NEX threshold years in the app come from a two-model COG subset on a roughly 25 km grid cell, not the full NEX model archive and not a local forecast.
- A successful EONET query with zero matching events does not establish that the region is hazard-free.

## Sources for follow-up

- [2026 Field Shift challenge](https://www.spaceappschallenge.org/2026/challenges/field-shift-adapting-farms-with-nasa-data/)
- [NASA POWER source timing](https://power.larc.nasa.gov/docs/methodology/data/sources/) · [FAO-56 method](https://www.fao.org/4/x0490e/x0490e06.htm)
- [NASA HLS products and status](https://hls.gsfc.nasa.gov/data-products/) · [NASA CMR Search API](https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html)
- [NASA NEX-GDDP-CMIP6](https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/) · [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/access-basics/)
- [NASA submission license recheck](../governance/NASA_SUBMISSION_LICENSE_RECHECK_2026-10-07.md)
