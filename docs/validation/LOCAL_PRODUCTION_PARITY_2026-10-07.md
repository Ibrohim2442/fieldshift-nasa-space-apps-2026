# Local-to-production parity check — 7 October 2026

## Build identity

- Local React app: `pnpm dev --host 127.0.0.1` from the repository on `codex/internal`.
- Public site: [https://fieldshift-nasa-space-apps-2026.netlify.app](https://fieldshift-nasa-space-apps-2026.netlify.app).
- Application code at the start of this check was commit `67d6c5e`; the deployed app was served from the same production branch.
- The parity record was published in documentation-only commit `1f1b118` at 5:03 PM; Netlify published that commit on `codex/internal`.
- Compared all six files in `dist` with the hosted origin. All five JavaScript and CSS assets, including the lazy NASA map module, had identical SHA-256 hashes and byte lengths. Netlify adds a hosting comment and `/.netlify/scripts/hud` to the served HTML; app metadata and asset references match the local build.

## Low-volume live parity results

The same Tashkent demo point (41.30, 69.24) was used in both versions. These checks exercise real provider-backed behavior and are not a load test.

| Capability | Local | Netlify production |
| --- | --- | --- |
| NASA POWER recent climate | HTTP 200; 1 October 2025–30 September 2026; 365/365 paired rain and temperature days; dashboard showed 464 mm precipitation and 16.3 °C mean temperature | Same date range, coverage, and displayed values |
| NASA POWER long-term history | HTTP 200; dashboard loaded annual history from 2001–2025 | Same history range and dashboard content |
| ISRIC SoilGrids context | HTTP 200; pH 7.3, organic carbon 15.05 g/kg, clay 23.95%; 14 valid source cells for each layer | Same values and valid-cell counts |
| NASA HLS point sample | Dashboard loaded paired NDVI 0.536 / NDMI 0.243 from 10 June 2026; clearly labeled as 119-day-old archive context | Same observation and age label |
| NASA HLS field sample | `POST /api/hls-field-sample` returned HTTP 200 for a three-point synthetic smoke geometry; four scenes searched, two observations returned, zero failed scenes | Same HTTP status and response counts |
| NASA NEX-GDDP-CMIP6 | Dashboard showed +2 °C threshold years 2036 (SSP2-4.5) and 2032 (SSP5-8.5) for the documented two-model COG subset | Same scenario years and caveat |
| NASA POWER ICASA export | Live one-year `.WTH` flow reported “Saved 365 NASA POWER daily rows” for 1 October 2025–30 September 2026 | Same NASA response row count and UI success status |
| NASA archive and regional context | HLS/CMR, ECOSTRESS, NISAR, and EONET sections loaded; archive age and metadata-only limits were shown | Same workflows and caveats loaded |
| Advisor and offline brief | `GET /api/advisor` returned HTTP 200 with `available:false`; the local rules-based brief generated with evidence links | Same advisor status and generated brief |

The field-sample polygon was only a transport and response-shape smoke check around the demo point. It was not a real farm boundary or farm measurement. NASA observations were low-volume; no public load test was performed.

## Exports and limits

- Markdown brief and GeoJSON controls were present and enabled after the location loaded. Clicking the offline-brief action displayed the generated brief and evidence links in both versions.
- The in-app browser did not surface a `download` event for Blob-based exports on either origin. The ICASA flow did complete in both versions and reported 365 formatted daily rows, but this session did not independently inspect a saved file. The existing `pnpm test:functional` browser-mock check verifies Markdown and GeoJSON filenames, MIME types, contents, attached-anchor behavior, and delayed object-URL cleanup.
- No `OPENAI_API_KEY` is present in the local environment or configured on Netlify. Generative answers are intentionally unavailable in both versions; the local evidence brief remains available. Adding a server-side key would be a separate configuration change.
- Netlify functions keep in-memory caches and rate limits per instance. The local mocked burst results do not establish multi-instance hosting capacity or provider quotas. Review function usage and upstream limits before a high-traffic event.

## Conclusion

At this checkpoint, production serves byte-identical app JavaScript/CSS assets and the tested NASA, soil-context, field-sampling, scenario, and offline-brief flows matched local behavior. No application-code parity gap was found in these checks. Download-file capture from the hosted page and high-volume Netlify capacity remain outside the evidence collected here.
