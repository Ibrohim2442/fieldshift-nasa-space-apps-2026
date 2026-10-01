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

## Sources and interpretation

- [NASA POWER Monthly API](https://power.larc.nasa.gov/docs/services/api/temporal/monthly/)
- [NASA HLS data products](https://hls.gsfc.nasa.gov/data-products/)
- [NASA NEX-GDDP-CMIP6 collection](https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/)
- [ISRIC SoilGrids documentation](https://docs.isric.org/globaldata/soilgrids/)

These checks confirm that the current local backend can retrieve and parse these specific responses. They do not certify long-term service availability, all coordinates, every NASA map layer, deployment networking, or an actual farm's conditions.
