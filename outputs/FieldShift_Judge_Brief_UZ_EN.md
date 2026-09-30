# FieldShift · Judge brief

**Snapshot:** 30 September 2026  
**Use with:** [the live-demo guide](fieldshift-react/PRESENTATION.md), [NASA data roadmap](fieldshift-react/NASA_DATA_ROADMAP.md), [rotation evidence audit](fieldshift-react/ROTATION_EVIDENCE_AUDIT.md), and [pitch deck v8](FieldShift_NASA_Space_Apps_Pitch_v8.pptx).

## 35-second pitch (English)

> Farmers make rotation choices with local soil and water limits, while the climate and satellite evidence they need is spread across datasets with different scales and dates. FieldShift brings NASA climate signals, satellite context, soil information, and farmer priorities into one transparent workspace. It compares crop sequences as screening options, shows where every signal came from, and exports a source-linked evidence brief. The goal is to help farmers and agronomists ask better local questions—not to replace their judgment with a yield forecast.

## Hakamlar savol bersa · judge Q&A

### “Does NASA pick the best crop rotation?”

**Answer:** No. NASA data contribute context to the water-fit screen when valid daily climate data are available. Farmers still provide soil texture, water access, previous crop, and planning priority. The score is a transparent, uncalibrated heuristic; it is not a yield, profit, or probability model. The long-term POWER history is shown for context and does not change pathway ranks.

**O‘zbekcha eslatma:** NASA ma’lumoti muhitni tushuntiradi; yakuniy tanlov fermer va mahalliy agronom bilan qilinadi.

### “What does a pathway score mean?”

**Answer:** The three core screens—water fit, crop diversity, and rotation balance—are capped at 30–90. The optional FAO-referenced salinity index is a separate 0–100 screen, shown only with quantitative crop-response coverage. The selected pathway exposes the terms behind each core score, including crop-demand assumptions and NASA POWER rain-versus-reference-ET₀ context when available. The Build soil priority currently sorts by crop-family diversity as a proxy only; it does not estimate a change in soil health. These screens are uncalibrated and do not predict yield or profit. Priority settings reorder options; local farm evidence and agronomist review are still needed.

**Uzbekcha eslatma:** Uchta asosiy ball 30–90 oralig‘ida, sho‘rlanish indeksi esa alohida 0–100. Har bir ball sababi ochiq ko‘rsatiladi, lekin ular hosil yoki foyda bashorati emas.

### “Are the rotation benefits caused by the crop sequence alone?”

**Answer:** No. The cited Karshi and Tashkent studies also varied tillage and residue management, and the Khorezm work included bed/tillage, residue, nitrogen, and irrigation treatments. Their findings describe combined field systems; FieldShift does not attribute measured outcomes to a crop sequence alone. We also flag a source inconsistency in Karshi NT1: the abstract and methods say chickpea, while the crop-year results table lists barley. The app follows the table provisionally. The Khorezm source says “winter cover crop” but does not identify the species.

**Uzbekcha eslatma:** Tadqiqotlarda ekin ketma-ketligi bilan birga yerga ishlov, qoldiq va boshqa boshqaruv usullari ham o‘zgargan. Shuning uchun natijani faqat rotatsiyaga bog‘lamaymiz. Karshi maqolasidagi NT1 tafovuti ochiq ko‘rsatilgan; Khorezm manbasi cover-crop turini aniqlamaydi.
### "What do the crop phases show?"

A phase is one crop step, not always one calendar year. The selected 2-5-phase horizon is a planning view. Where a card repeats a source pattern to fill that view, the added phases are not outcomes reported by the study. Confirm calendars and local fit with an agronomist.

### “How does the satellite reading represent a whole field?”

**Answer:** It does not represent every part of the field. A point chart is a single 30 m HLS pixel at the selected pin. The optional boundary tool uses up to 12 systematic sites and reports the median, IQR, and valid-site counts for returned dates. Expand **Sample sites** to show each requested site's WGS84 coordinates and paired values. NASA identify results are matched by their returned locations; when NDVI or NDMI is `NoData`, both stay null and appear as a dash, never as zero. The offline brief and GeoJSON preserve those per-site results. These statistics describe sampled sites only; they are not complete raster coverage or an area-weighted field estimate. In this demo, the rectangle is synthetic, not a team farm.

**O`zbekcha eslatma:** Jadvalda 12 tagacha tanlangan nuqtaning koordinatasi va juft NDVI/NDMI qiymatlari ko`rsatiladi. Chiziqcha qiymat yo`qligini anglatadi, nolni emas. Ayrim nuqtalar bir xil 30 metrlik pikselga tushishi mumkin; bu natija butun maydon o`rtachasi emas.

**Quality note:** The current NASA ImageServer route applies its named cloud-mask function for NDVI and derives NDMI from the same locked scene. The app does not display the full Fmask bit field or claim extra water, snow, or aerosol screening. We checked HLS-VI and Fmask catalog metadata, but have not sampled those COG pixels or run an authenticated AppEEARS task.

**Sifat bo`yicha eslatma:** Hozirgi ImageServer oqimi NDVI uchun cloud-mask funksiyasidan foydalanadi va NDMI ni shu sahnadan hisoblaydi. Ilova to`liq Fmask bitlarini ko`rsatmaydi, suv/qor/aerozol bo`yicha qo`shimcha filtrlash bor deb da`vo qilmaydi. HLS-VI va Fmask katalog tavsiflari tekshirildi, lekin COG piksellari AppEEARS orqali olinmagan.

### “Why are the latest HLS values old?”

**Answer:** We show the actual age so an archived value cannot look like current crop status. On the 29 September 2026 check, the latest returned paired point observation was 10 June: NDVI 0.536296 and derived NDMI 0.243368, 111 days old. One of four scenes returned a paired pixel in the latest refresh; three had no valid pair and none failed. An earlier refresh that day returned two of four; the v7 slide shows the latest one-of-four refresh, and its notes explain the earlier result. NASA CMR listed newer granule metadata for the tile, while the public numeric ImageServer reported earlier global date extents. That observed catalog/service mismatch does not tell us why the pixel was unavailable, and metadata does not prove a clear pixel exists. We label the sample ARCHIVE and read current counts from the live app during the demo.

**30 September recheck:** The same last confirmed 10 June pixel is **112 days old** today. The local HLS route returned HTTP 502, so no newer point value was verified; this does not prove NASA was unavailable. The v8 slide keeps the 29 September evidence snapshot and its speaker notes record this recheck. [NASA HLS status and conditional latency](https://hls.gsfc.nasa.gov/hls-data/)

**If asked about latency:** NASA reports nominal HLS delivery latency of 1.7 days when all Level-1 and auxiliary atmospheric inputs are available. Our selected point result is archived, and the CMR/ImageServer mismatch remains unexplained; this nominal latency does not resolve it. Our observation is about this public numeric sampling route and point result, not a claim that the HLS archive itself is 112 days behind.

### “Are unusual rainfall years being deleted or called bad data?”

**Answer:** No. An exploratory median/MAD screen only highlights years for review when the absolute modified z-score exceeds 3.5. NIST describes that threshold as a potential-outlier flag, not proof of an error; annual rainfall can also be skewed. Highlighted values stay in the chart, regression, and exports. A nearby station record and NASA POWER release notes are the next checks. Tashkent has no flagged year in the current 2001–2020 baseline check.

### "How do you use SMAP for soil moisture?"

**Answer:** We show NASA's SMAP L4 root-zone layer as regional map context, not as a measurement at the field pin. Its related L4 products are 9 km and 3-hourly, and they assimilate SMAP L-band observations into a land-surface model. NASA POWER's MERRA-2 `GWETROOT` and optional SoilGrids topsoil properties are separate modeled context with different depth, units, and time support; we do not combine them into a soil score. As of 29 September 2026, NSIDC says SMAP products from 14 May through 28 July 2026 are being reprocessed because of a geolocation issue, so we would check the current version and quality flags before quoting numeric values from that period. [NSIDC SMAP L4 v8](https://nsidc.org/data/spl4smgp/versions/8)

**O‘zbekcha eslatma:** SMAP xaritada taxminan 9 km lik hududiy qatlam; pin bo‘yicha o‘lchov emas. POWER va SoilGrids boshqa chuqurlik hamda birlikdagi model konteksti, ularni bitta ballga qo‘shmaymiz. 2026-yil 14-may-28-iyul oralig‘idagi SMAP ma’lumotlari qayta ishlanayotgani sababli, raqam aytishdan oldin versiya va sifat bayroqlarini tekshiramiz.

### "Which NASA observations are actually in the demo?"

| NASA source | What FieldShift uses it for | Scale and boundary to state |
|---|---|---|
| POWER Daily + Climatology + Monthly | Daily climate context and normals; completed-year rainfall and temperature history | Rain and meteorology have different grid sizes; neither is a farm station. Long-term trends are descriptive and do not alter rotation ranks. |
| HLS L30/S30 + CMR | Cloud-screened 30 m point NDVI and derived NDMI; optional sample-site summaries; separate catalog metadata | Point pixels and sampled sites only. CMR granule metadata are not numeric pixel observations. |
| GIBS | Browse imagery and time-varying map layers | Regional visual context, not measurements read from the field pin. |
| NEX-GDDP-CMIP6 | Two-model, two-scenario temperature-threshold context | A roughly 25 km grid-cell subset, not the full model ensemble or a local forecast. |
| SMAP, GPM, VIIRS, MODIS | Map-layer context for soil wetness, rainfall, fire detections, and vegetation | SMAP L4 is about 9 km; GPM IMERG is about 10 km; VIIRS fire detections are nominally 375 m; MODIS NDVI is 250 m. Map colors are not point samples. |
| CMR matches for ECOSTRESS and NISAR; EONET | Archive-footprint or regional-event metadata | No ECOSTRESS or NISAR raster value is sampled; EONET is not a farm-level alert. |

We choose sources by the question they can answer. The demo does not claim that every NASA product measures an individual farm.

### “What about soil measurements and local validation?”

**Answer:** The farmer’s soil and water inputs remain explicit. Optional SoilGrids data add a modeled neighborhood context; they do not overwrite user inputs or replace a laboratory sample. A local weather-station CSV can be compared in the browser against date-matched NASA POWER values. For a real field trial, the team needs a verified boundary, soil test, and station or agronomist review.

### “What happens to the field boundary and AI data?”

**Answer:** The boundary is processed in the browser. For the optional HLS sample request, only the selected interior coordinates are sent to FieldShift’s same-origin server and then to NASA. The demo’s generative AI advisor is not configured; the local evidence brief works offline. Any optional AI key stays server-side.

## Short demo route

1. Call Tashkent a demonstration coordinate, not a surveyed farm.
2. Show the recent POWER summary and 2001–2025 history. If the rainfall review screen comes up, say “check this against a station,” not “this is wrong.”
3. Change a farmer priority or water-access input. Open **How the scores are formed** and explain one pathway trade-off. Say that regional trial outcomes combine rotation with management practices; if NT1 is selected, explain its flagged chickpea/barley discrepancy.
4. Show GIBS as regional context, then show HLS dates, age, scene counts, and the ARCHIVE label. If drawing a boundary, call it an illustrative sample shape. Expand the HLS sample-site table to show the paired values and coordinates, and say that sites may share a 30 m pixel.
5. Generate the offline brief and export the GeoJSON to show source links, dates, units, per-site HLS point features, and missing-data handling.

If a live feed times out, state which request did not return a value and continue with the loaded NASA POWER panel and the dated screenshots in the deck. Never turn a missing pixel into zero.

## Source links for follow-up

- [NASA POWER Monthly API](https://power.larc.nasa.gov/docs/services/api/temporal/monthly/)
- [NASA POWER data-source grids](https://power.larc.nasa.gov/docs/methodology/data/sources/)
- [NASA POWER Release Guide](https://power.larc.nasa.gov/docs/release-guide/)
- [NIST modified z-score guidance](https://itl.nist.gov/div898/handbook/eda/section3/eda35h.htm)
- [NASA HLS products](https://hls.gsfc.nasa.gov/data-products/)
- [NASA HLS data access and latency](https://hls.gsfc.nasa.gov/data-access-and-tools/)
- [NASA CMR Search API](https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html)
- [NASA NEX-GDDP-CMIP6 collection](https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/)
- [Karshi rainfed no-till and residue-management field study (2024)](https://www.frontiersin.org/journals/agronomy/articles/10.3389/fagro.2024.1453976/full)
- [Tashkent cotton rotation and tillage study (2014)](https://dergipark.org.tr/en/pub/ejss/article/73444)
- [Khorezm cotton / winter-cover-crop study (FAO AGRIS, 2011)](https://agris.fao.org/search/en/records/674867fc7625988a371b20d1)
- [NASA GIBS access basics](https://nasa-gibs.github.io/gibs-api-docs/access-basics/)



