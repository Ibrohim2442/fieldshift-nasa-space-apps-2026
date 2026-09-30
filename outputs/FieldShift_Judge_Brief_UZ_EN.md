# FieldShift · Judge brief

**Snapshot:** 30 September 2026  
**Use with:** [the live-demo guide](fieldshift-react/PRESENTATION.md), [NASA data roadmap](fieldshift-react/NASA_DATA_ROADMAP.md), [rotation evidence audit](fieldshift-react/ROTATION_EVIDENCE_AUDIT.md), and [pitch deck v13](FieldShift_NASA_Space_Apps_Pitch_v13.pptx).

## 35-second pitch (English)

> Farmers make rotation choices with local soil and water limits, while the climate and satellite evidence they need is spread across datasets with different scales and dates. FieldShift brings NASA climate signals, satellite context, soil information, and farmer priorities into one transparent workspace. It compares crop sequences as screening options, shows where every signal came from, and exports a source-linked evidence brief. The goal is to help farmers and agronomists ask better local questions-not to replace their judgment with a yield forecast.

## Daily POWER coverage cue

When the climate panel says NASA POWER data are ready, point to the paired rain-and-mean-temperature day count and its expected-calendar-day denominator. Say: “We show how many daily pairs support this 12-month summary; missing, sentinel, negative-rain, and implausible-temperature values stay out of the paired statistics.” Clarify that this count describes the rain/temperature pair, not every optional POWER parameter. If the feed is unavailable, show no climate value and do not substitute zero.

**O'zbekcha eslatma:** NASA POWER ma'lumoti tayyor bo'lsa, yog'in va o'rtacha harorat birga mavjud bo'lgan kunlar sonini ko'rsatamiz. Yetishmagan yoki shubhali qiymatlar nolga aylantirilmaydi; qamrov ko'rsatkichi faqat shu juft ko'rsatkichlarga tegishli. Ma'lumot kelmasa, iqlim qiymatini ko'rsatmaymiz.

### Same-date ET₀ and water-balance cue

When FAO-56 reference ET₀ is available, point to its valid/candidate-day count separately from rain/temperature coverage. The rain-minus-ET₀ balance and water-deficit factor compare precipitation and estimated ET₀ on the same UTC dates; both are withheld if complete ET₀ inputs cover less than 80% of paired rain/temperature dates. The displayed ET₀ uses NASA POWER gridded weather and a daily-mean RH approximation (FAO-56 Eq. 19, less desirable than separate RHmax/RHmin inputs); elevation is inferred from period-mean pressure. Call it standard-grass screening context, not crop water need or an irrigation requirement. If the count is insufficient, say the balance is unavailable; do not reconstruct it from the full-window rainfall total. [FAO-56 method and input guidance](https://www.fao.org/4/x0490e/x0490e06.htm) · [FAO-56 daily humidity method](https://www.fao.org/4/x0490e/x0490e07.htm) · [FAO weather-data integrity guidance](https://www.fao.org/4/x0490e/x0490e0m.htm)

**O'zbekcha eslatma:** FAO-56 ET₀ ko'rsatilsa, uning to'liq kirishlari bor kunlar sonini yog'in-harorat qamrovidan alohida ayting. `Yog'in − ET₀` balansi va suv tanqisligi koeffitsiyenti faqat ayni UTC sanalaridagi juft qiymatlardan hisoblanadi; ET₀ kirishlari juft kunlarning 80 foizidan kamida mavjud bo'lsa, balans berilmaydi. ET₀ NASA POWER panjara ob-havosiga asoslangan standart o't talabining taxmini; ekin suvi yoki sug'orish normasi emas. O'rtacha RH usuli taxminiy, balandlik esa o'rtacha bosimdan olinadi. Qamrov yetmasa, balans yo'q deb ayting; uni umumiy 12 oylik yog'indan hisoblamang.

### Precipitation freshness cue

NASA POWER's daily IMERG series can mix Late and Final Run values in its recent tail; NASA recommends ending precipitation climate-trend analysis about 3.5 months behind near-real-time. The demo's 12-month daily view is for recent-condition screening. Multi-year descriptive slopes come from the separate Monthly API. NASA gives a separate two-month trend cutoff for meteorological data. [NASA POWER source timing](https://power.larc.nasa.gov/docs/methodology/data/sources/)

**O'zbekcha eslatma:** So'nggi IMERG yomg'in ma'lumotlari Late va Final Run qiymatlarini aralashtirishi mumkin. NASA yomg'in trendi uchun so'nggi taxminan 3.5 oyni chiqarishni tavsiya qiladi. Ilovadagi 12 oylik panel yaqindagi sharoitni ko'rib chiqish uchun; ko'p yillik trend alohida Monthly API dan olinadi.

## Judge-scorecard crosswalk

The 2026 Field Shift challenge asks for a decision-support tool that joins NASA Earth observations with local soil information, crop characteristics, and farmer priorities. An official 2026 local-event page lists Impact, Creativity, Validity, Relevance, and Presentation as the five core criteria. The detailed judging document linked below is the 2025 guide; check the 2026 submission materials and your local-event instructions again when they are published. Use this table to rehearse the evidence, not to assume a score.

| Criterion | What to show in FieldShift | Claim boundary |
|---|---|---|
| Impact | A farmer or agronomist can compare climate context, field-sample evidence, and researched rotation options in one workflow. State the local decision it could help with. | The prototype has not measured yield gains, water savings, soil-carbon change, or adoption outcomes. |
| Creativity | Explain how the app keeps observations, model context, farmer inputs, and missing-data status together while preserving each source's scale and date. | Do not claim the approach is unprecedented; describe the concrete integration and traceable evidence. |
| Validity | Open one source-backed score explanation, then show an observation date, scale, and source status. Distinguish paired HLS pixels from regional browse layers and POWER grids. | Scores are uncalibrated screens. HLS results are dated point/sample-site observations, not a field-wide diagnosis. |
| Relevance | Trace the challenge inputs directly: NASA Earth observations + farmer soil/water inputs + crop traits and priorities -> rotation options to explore. | The app supports a planning conversation; it does not prescribe a rotation or estimate a soil-health change. |
| Presentation | Use the short pitch, then the three-stop app tour: climate context, one pathway explanation, and dated satellite evidence. If a feed fails, name it and use only the clearly labeled archive fallback. | A cached annual history is historical context, never a live observation or current-weather substitute. |

References: [2026 Field Shift challenge](https://www.spaceappschallenge.org/2026/challenges/field-shift-adapting-farms-with-nasa-data/); [2026 Space Apps event page listing the five criteria](https://www.spaceappschallenge.org/2026/local-events/ajmer/); [2025 detailed judging guidance](https://spaceapps-v2-staging.s3.amazonaws.com/media/documents/Final_Space_Apps_2025_Judging_Guidelines_for_web.pdf).

## Hakamlar savol bersa · judge Q&A

### “Does NASA pick the best crop rotation?”

**Answer:** No. NASA daily climate contributes to the water-fit screen when valid data are available. Its rainfall-versus-ET₀ deficit factor uses same-date precipitation and ET₀ totals, plus a separate ET₀ input-coverage count; FieldShift omits that factor below its 80% completeness threshold. Farmers still provide soil texture, water access, previous crop, and planning priority. The score is a transparent, uncalibrated heuristic; it is not a yield, profit, or probability model. The long-term POWER history is shown for context and does not change pathway ranks.

**O‘zbekcha eslatma:** NASA ma’lumoti muhitni tushuntiradi; yakuniy tanlov fermer va mahalliy agronom bilan qilinadi.

### “What does a pathway score mean?”

**Answer:** The three core screens—water fit, crop diversity, and rotation balance—are capped at 30–90. The optional FAO-referenced salinity index is a separate 0–100 screen, shown only with quantitative crop-response coverage. Generic canola is excluded from that index because the FAO table gives different values for *Brassica rapa* and *B. napus*, but FieldShift does not capture the canola species. The selected pathway exposes the terms behind each core score, including crop-demand assumptions and a NASA POWER rain-minus-reference-ET₀ deficit factor calculated on matching dates when coverage allows. The Build soil priority currently sorts by crop-family diversity as a proxy only; it does not estimate a change in soil health. These screens are uncalibrated and do not predict yield or profit. Priority settings reorder options; local farm evidence and agronomist review are still needed.

**Uzbekcha eslatma:** Uchta asosiy ball 30–90 oralig‘ida, sho‘rlanish indeksi esa alohida 0–100. Har bir ball sababi ochiq ko‘rsatiladi, lekin ular hosil yoki foyda bashorati emas.

### "Where do the rotation options apply?"

The current candidate sequence library comes from field studies in Karshi, Tashkent Region, and Khorezm, Uzbekistan. Outside those production settings, treat the rankings as comparative examples, not locally validated crop suitability. Coordinates and NASA climate context do not confirm a local crop calendar, seed supply, irrigation system, or market.

**O`zbekcha eslatma:** Rotatsiya variantlari O`zbekistonning Karshi, Toshkent viloyati va Xorazm dala tadqiqotlariga asoslangan. Bu hududlardan tashqarida ularni mahalliy tasdiqlangan tavsiya emas, misol sifatida ko`ring. Koordinata va NASA iqlim ma'lumoti ekin mahalliy sharoitga mosligini tasdiqlamaydi.

### "Are the rotation benefits caused by the crop sequence alone?"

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

**30 September recheck:** The same last confirmed 10 June pixel is **112 days old** today. The local HLS route returned HTTP 502, so no newer point value was verified; this does not prove NASA was unavailable. Pitch v13 slide 5 now visibly identifies the long-term series as **POWER Monthly · MERRA-2 · 2001–2025**, while its footnote and speaker notes distinguish recent daily IMERG as a separate product. The image is a dated presentation snapshot; read current status from the app when feeds succeed. Speaker notes retain the exact-pin offline HLS behavior. [NASA HLS status and conditional latency](https://hls.gsfc.nasa.gov/hls-data/)

**Exact-pin offline behavior:** If the Tashkent HLS request fails, the app can show the exact successful NASA response saved on 29 September: 25 May and 10 June paired Landsat point pixels, two paired scenes out of four, and zero failed requests. A later successful refresh on 29 September returned only the 10 June pair (one of four, three no-pair); the app's offline fixture preserves the earlier response as captured and does not combine those counts. The **ARCHIVE** card shows the saved-response verification date and observation age. A successful live `no-clear-pixel` response stays no-clear; any live result takes precedence. The snapshot only works at 41.300000, 69.240000 and does not describe current crop status, a polygon sample, or pathway scores.

**If asked about latency:** NASA reports nominal HLS delivery latency of 1.7 days when all Level-1 and auxiliary atmospheric inputs are available. Our selected point result is archived, and the CMR/ImageServer mismatch remains unexplained; this nominal latency does not resolve it. Our observation is about this public numeric sampling route and point result, not a claim that the HLS archive itself is 112 days behind.

### “Are unusual rainfall years being deleted or called bad data?”

**Answer:** No. An exploratory median/MAD screen only highlights years for review when the absolute modified z-score exceeds 3.5. NIST describes that threshold as a potential-outlier flag, not proof of an error; annual rainfall can also be skewed. Highlighted values stay in the chart, regression, and exports. A nearby station record and NASA POWER release notes are the next checks. Tashkent has no flagged year in the current 2001–2020 baseline check.

### "How do you use SMAP for soil moisture?"

**Answer:** We show NASA's SMAP L4 root-zone layer as regional map context, not as a measurement at the field pin. Its related L4 products are 9 km and 3-hourly, and they assimilate SMAP L-band observations into a land-surface model. NASA POWER's MERRA-2 `GWETROOT` and optional SoilGrids topsoil properties are separate modeled context with different depth, units, and time support; we do not combine them into a soil score. The POWER index is dimensionless relative saturation (0 water-free, 1 saturated) for a modeled 0–100 cm layer; FieldShift reports valid/expected daily coverage for its latest-month mean and omits that mean below 80% coverage. Its matched-month 2001–2020 MERRA-2 reference is withheld unless that same recent-month coverage gate passes. As of 29 September 2026, NSIDC says SMAP products from 14 May through 28 July 2026 are being reprocessed because of a geolocation issue, so we would check the current version and quality flags before quoting numeric values from that period. [NSIDC SMAP L4 v8](https://nsidc.org/data/spl4smgp/versions/8)

**O‘zbekcha eslatma:** SMAP xaritada taxminan 9 km lik hududiy qatlam; pin bo‘yicha o‘lchov emas. POWER va SoilGrids boshqa chuqurlik hamda birlikdagi model konteksti, ularni bitta ballga qo‘shmaymiz. GWETROOT 0–100 sm qatlam uchun nisbiy to‘yinganlik indeksi (0 — suvsiz, 1 — to‘yingan); oylik o‘rtacha faqat kunlarning kamida 80 foizi yaroqli bo‘lsa ko‘rsatiladi va yaroqli/kutilgan kunlar soni beriladi. Shu oyning 2001–2020 MERRA-2 referensi ham ayni 80 foizlik qamrov mezonidan o‘tgandagina ko‘rsatiladi. 2026-yil 14-may-28-iyul oralig‘idagi SMAP ma’lumotlari qayta ishlanayotgani sababli, raqam aytishdan oldin versiya va sifat bayroqlarini tekshiramiz.

### "Which NASA observations are actually in the demo?"

| NASA source | What FieldShift uses it for | Scale and boundary to state |
|---|---|---|
| POWER Daily + Climatology + Monthly | Daily climate context, 2001–2020 climatology references, and completed-year rainfall and temperature history | Recent daily rain is GPM IMERG (~0.1°); the POWER 2001–2020 rainfall climatology reference is MERRA-2 (~0.5°). Their displayed percentage is a cross-product contrast, not a like-for-like anomaly or crop recommendation. [NASA POWER Climatology API](https://power.larc.nasa.gov/docs/services/api/temporal/climatology/) · [POWER meteorology climatology metadata](https://www.arcgis.com/home/item.html?id=97423bcb014a4dbbbb30a89c65e9bbcf). Neither grid is a farm station; long-term trends are descriptive and do not alter rotation ranks. |
| HLS L30/S30 + CMR | Cloud-screened 30 m point NDVI and derived NDMI; optional sample-site summaries; separate catalog metadata | Point pixels and sampled sites only. CMR granule metadata are not numeric pixel observations. |
| GIBS | Browse imagery and time-varying map layers | Regional visual context, not measurements read from the field pin. |
| NEX-GDDP-CMIP6 | Two-model, two-scenario temperature-threshold context | A roughly 25 km grid-cell subset with no ensemble-spread estimate, not the full model ensemble or a local forecast. NASA recommends qualified-expert consultation for non-research uses; treat it as context only. [NASA use guidance](https://www.nasa.gov/nasa-earth-exchange-nex/gddp/downscaled-climate-projections-nex-gddp-cmip6/) |
| SMAP, GPM, VIIRS, MODIS | Map-layer context for soil wetness, rainfall, fire detections, and vegetation | SMAP L4 is about 9 km; GPM IMERG is about 10 km; VIIRS fire detections are nominally 375 m; MODIS NDVI is 250 m. Map colors are not point samples. |
| CMR matches for ECOSTRESS and NISAR; EONET | Archive-footprint or regional-event metadata | No ECOSTRESS or NISAR raster value is sampled; EONET is not a farm-level alert. |

We choose sources by the question they can answer. The demo does not claim that every NASA product measures an individual farm.

### “What about soil measurements and local validation?”

**Answer:** The farmer’s soil and water inputs remain explicit. Optional SoilGrids data add a modeled neighborhood context; they do not overwrite user inputs or replace a laboratory sample. A local weather-station CSV can be compared in the browser against date-matched NASA POWER values. For a real field trial, the team needs a verified boundary, soil test, and station or agronomist review.

### “What happens to the field boundary and AI data?”

**Answer:** The boundary is processed in the browser. For the optional HLS sample request, only the selected interior coordinates are sent to FieldShift’s same-origin server and then to NASA. The demo’s generative AI advisor is not configured; the local evidence brief works offline. Any optional AI key stays server-side.

## Short demo route

1. Call Tashkent a demonstration coordinate, not a surveyed farm.
2. At the exact Tashkent pin (41.300000, 69.240000), the long-term POWER card can show the 2001-2025 series as a 30 September 2026 `VERIFIED SNAPSHOT` if the fresh history request fails. Its displayed annual values were rechecked against a direct NASA POWER response on that date. Say: "This is dated historical context, not live climate; it does not supply current weather or change the rotation ranking." Other coordinates do not receive this fallback. Show recent POWER conditions only when the live daily panel reports a successful response. If the rainfall review screen comes up, say "check this against a station," not "this is wrong."
3. Change a farmer priority or water-access input. Open **How the scores are formed** and explain one pathway trade-off. If POWER coverage is sufficient, show the matched-date rain/ET₀ deficit factor and the separate ET₀ day count; otherwise leave it unavailable. Say that regional trial outcomes combine rotation with management practices; if NT1 is selected, explain its flagged chickpea/barley discrepancy.
4. Show GIBS as regional context, then show HLS dates, age, scene counts, and the ARCHIVE label. If drawing a boundary, call it an illustrative sample shape. Expand the HLS sample-site table to show the paired values and coordinates, and say that sites may share a 30 m pixel.
5. Generate the offline brief and export the GeoJSON to show source links, dates, units, source-status metadata, per-site HLS point features, and missing-data handling. EONET metadata separates valid matching records in the API response from the four records shown in the UI and flags when the 100-record query cap was reached; a capped response may omit additional matches. If an EONET request succeeded with zero results, explain that zero is not a hazard-clearance signal.

If a live feed times out, state which request did not return a value and continue with only the panels that loaded. The exact-pin annual snapshot is a historical fallback only; it cannot stand in for live daily conditions. The deck's dated screenshots are separate archived presentation evidence. Never turn a missing pixel into zero.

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



