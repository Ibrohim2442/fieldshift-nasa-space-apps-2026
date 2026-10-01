# Controlled NASA and SoilGrids live smoke check — 1 October 2026

These were small, individual requests through the local production server at `http://localhost:4178`, using the app's Tashkent demo pin (41.300000, 69.240000). The three-site field sample is synthetic and is not a real farm boundary. This is availability and parser evidence, not a load test; no public endpoint was stress-tested.

## Results

| Path | Result | Evidence and limits |
|---|---:|---|
| NASA POWER monthly climate history | HTTP 200 | 25 complete annual records, 2001–2025; response identified the POWER Agroclimatology Monthly API. This route validates reported units before calculating annual values. |
| ISRIC SoilGrids WCS context | HTTP 200 | Available; 250 m source grid, 0–5 cm layer, 1 km neighborhood, 14 valid cells for each property. Returned pH 7.3, organic carbon 15.05 g/kg, and clay 23.95%. This is gridded context, not a local lab test. |
| NASA HLS point | HTTP 200 | One paired 30 m observation, dated 2026-05-20, with no scene/catalog errors. At the check date it is 134 days old, so the app marks it as archive context, not current crop status. |
| NASA HLS field sample | HTTP 200 | Three synthetic sites; four candidate scenes; two scenes had valid paired data for all three sites; zero failed scenes or catalog searches. Valid dates were 2026-05-25 and 2026-06-10. This does not represent a farm or a full-field estimate. |
| NASA NEX-GDDP-CMIP6 crossing-year sample | HTTP 200 | Two-model subset returned 2036 for SSP2-4.5 and 2032 for SSP5-8.5 against the 1950–1979 baseline on a 0.25° grid. These are scenario indicators, not forecasts. |

The two NEX GeoTIFF object HEAD checks returned HTTP 200 and lengths of 189,954 bytes (SSP2-4.5) and 163,217 bytes (SSP5-8.5). Both fit beneath the default 2,000,000-byte upstream response cap.

## Direct-browser service checks — 1 October 2026

These additional low-volume requests exercised the NASA services the React client calls directly. The coordinates below (41.8781, -93.0977) are an API smoke-test point in Iowa, not a team farm.

| Path | Result | Evidence and limits |
|---|---:|---|
| NASA POWER Daily, dashboard inputs | HTTP 200 | 365 paired precipitation/temperature dates from 2025-10-01 through 2026-09-30; units were mm/day and C. The production client parser returned 364/365 valid pairs after filtering unavailable values. |
| NASA POWER climatology | HTTP 200 | Header declared January 2001–December 2020; all 12 calendar-month normals were present, plus an annual field. POWER included its standard informational message about the pre-computed period. The production parser now accepts this message only when the declared range, units, and complete monthly values validate. The live parser returned 12 monthly points, a 898 mm monthly-reference total, +1.36 °C temperature anomaly, and a 0.54 latest root-wetness normal. These are gridded context, not farm measurements. |
| NASA POWER ICASA export | HTTP 200 | Expected NASA weather-file header, date and T2M fields, 365 daily rows, 27,337 bytes. CORS allowed the test origin. The app's one-year export stays below its 5 MB client cap. |
| NASA GIBS date catalog | HTTP 200 | Wildcard CORS. The app's NDVI parser returned 12 monthly dates (2025-10-31 through 2026-09-21); the True Color latest-date parser returned 2026-10-01. |
| NASA CMR NISAR + ECOSTRESS | HTTP 200 | Wildcard CORS. The point query matched NISAR provisional metadata dated 2026-09-26 and ECOSTRESS V003 metadata dated 2026-09-14. Only archive metadata was read; no HDF5 pixels were downloaded or interpreted. |
| NASA CMR HLS L30/S30 | HTTP 200 | Wildcard CORS; both latest scene IDs matched the app's expected V2 title format. Point results were dated 2026-09-29 (L30) and 2026-09-17 (S30). |
| NASA HLS ImageServer metadata | HTTP 200 | Both services returned time extents; L30 ended 2026-07-22 and S30 2026-07-25. Each allowed the synthetic test origin. This intentionally records the older ImageServer extent separately from newer CMR catalog scenes. |
| NASA EONET regional events | HTTP 200 | Wildcard CORS; zero matching open events in the queried 30-day regional window. An empty event result is valid data, not an API failure. |

The production POWER parser was also run against the live daily and climatology responses after the fix; it produced baselineAvailable: true with 364/365 valid recent pairs. CORS requests used the synthetic origin https://fieldshift.example; the selected deployment host still needs its own browser-origin check. No NASA endpoint was stress-tested.

## GIBS image-service smoke — 1 October 2026

At the same synthetic Iowa point, each of the nine WMTS layers returned HTTP 200 with image/jpeg or image/png and wildcard CORS: True Color (2026-10-01), NDVI (2026-09-21), SMAP moisture and uncertainty (2026-09-28), GPM (2026-09-30), HLS L30 (2026-09-28), HLS S30 (2026-09-29), and Terra/Aqua LST (2026-10-01). The VIIRS fire WMS GetMap request returned HTTP 200 image/png for 2026-10-01. The MODIS LST legend returned HTTP 200 image/svg+xml (509,009 bytes).

These are single-tile service checks. Some responses were very small (155–334 bytes), which can represent a transparent/no-data tile; HTTP 200 and image MIME do not prove usable pixels at a field. No raster values were decoded.

## Sources and interpretation

- [NASA POWER Monthly API](https://power.larc.nasa.gov/docs/services/api/temporal/monthly/)
- [NASA HLS data products](https://hls.gsfc.nasa.gov/data-products/)
- [NASA NEX-GDDP-CMIP6 collection](https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/)
- [ISRIC SoilGrids documentation](https://docs.isric.org/globaldata/soilgrids/)

These checks confirm that the current local backend can retrieve and parse these specific responses. They do not certify long-term service availability, all coordinates, every NASA map layer, deployment networking, or an actual farm's conditions.
