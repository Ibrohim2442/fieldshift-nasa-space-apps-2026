# NASA POWER live smoke check — 7 October 2026

One low-volume request exercised the local production server's NASA POWER climate route for the app's Tashkent demo pin (41.300000, 69.240000). It returned HTTP 200 from NASA POWER API v2.10.0. This is a point availability and response-shape check, not a load test; no public endpoint received stress traffic.

## Response checked

- Daily precipitation and temperature covered 1 October 2025 through 30 September 2026. All 365 dates had paired values; none used NASA's `-999` fill value. Units were `mm/day` and `C`.
- The response included 12 monthly POWER climatology values for the declared January 2001–December 2020 reference period.
- Daily response sources were `SYN1DEG`, `GEOSIT`, `MERRA2`, and `POWER`.

These are NASA gridded estimates for the demo coordinate, not farm-station observations. The climatology is a historical reference, not a forecast. This check does not establish availability at other coordinates, verify every parameter's scientific suitability, or test the deployed browser origin.

See the [NASA POWER API documentation](https://power.larc.nasa.gov/docs/services/api/temporal/daily/) and [date-specific production validation](FUNCTIONAL_VALIDATION_2026-10-07.md).
