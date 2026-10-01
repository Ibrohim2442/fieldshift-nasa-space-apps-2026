# Functional validation record — 1 October 2026

These checks validate local logic and HTTP behavior. They do not certify visual behavior in every browser or live NASA service availability.

## Passed

- Coordinate parsing: `(0, 0)` and geographic boundaries are accepted; blank, out-of-range, `NaN`, and infinite coordinates are rejected.
- Browser file exports: Markdown brief and GeoJSON download content, MIME, filename, attached-anchor click, and delayed object-URL cleanup are checked with mocked browser APIs.
- NASA CMR metadata: collection, HLS, NISAR, and ECOSTRESS browser queries and the server-side HLS discovery query send `Client-Id: FieldShift/SpaceApps2026`; the JSON Accept header and every call site are regression-checked.
- Source attribution: the SoilGrids UI states CC BY 4.0, Markdown export includes NASA non-endorsement language and POWER citation guidance, and GeoJSON metadata carries NASA/ISRIC attribution and policy links.
- Production preview: `pnpm preview` is configured to start the same Node router as `pnpm start`; a local run on port 4181 returned 200 for the app, health check, and advisor status, and 400 for invalid POWER/HLS coordinates without upstream calls.
- Missing and blank latitude parameters on HLS and NEX routes are rejected before any spatial lookup, rather than being coerced to zero. The no-scene HLS-field cache is exercised past its 500-entry bound; repeat hits reuse entries and least-recently-used entries are evicted.
- Rotation ranking: multiple dryland alternatives remain available; heuristic scores stay within their documented range; score explanations and priority ordering are present; missing lab salinity does not create a salinity score.
- FAO-56 ET₀ guards: plausible weather returns a finite estimate; invalid humidity, latitude, and missing data are rejected.
- NASA POWER climatology parsing: the standard informational 2001–2020 message no longer suppresses valid normals; a complete unit-checked month set is used, while an incomplete set stays unavailable.
- NASA GIBS metadata: NDVI product, tile matrix, requested/default dates, and VIIRS layer configuration.
- API guards: invalid inputs return 400 and unsupported methods return 405 for POWER, SoilGrids, HLS point/field, and NEX routes. Advisor status does not require an OpenAI request.
- Route parity: all six same-origin API paths are registered in both the production Node server and Vite development server; an ephemeral local Vite server returned the expected status for every route without contacting NASA.
- The Vite development route check uses the same `runner` config loader as the production build, so the local harness stays within the workspace under restricted filesystem access.
- A separate production-process shutdown test confirms accepted requests can finish during the grace period, new requests are rejected, and an expired deadline terminates the process with failure status. The signal was simulated through test-only IPC on Windows; real host signal delivery remains a deployment check.
- The production router factory was instantiated on an ephemeral TCP port and used by the actual HTTP load tests. Latest build assets are `index-45bWqck3.js`, `index-FfG8KGxZ.css`, and `NasaMap-DDm9HJiB.js`; verify the active port 4177 preview serves them before a presentation.
- Proxy handling: forwarded addresses are ignored by default; explicitly trusted hops use validated IP addresses.
- Static deployment policy: `/healthz` GET/HEAD, static GET/HEAD, SPA fallback, missing-asset 404, encoded traversal rejection, method 405, HTML revalidation, fingerprinted asset caching, and baseline security headers.
- NASA map and location controls now expose a named group; the monthly NDVI slider announces the displayed date; the visually hidden GeoJSON input is removed from tab order while its visible trigger remains. Functional source-contract checks cover all three semantics; rendered keyboard and screen-reader behavior still needs target-browser verification.
- Latest preview smoke on port 4177 returned HTTP 200 for `/`, `/healthz`, `index-C5IdtcjU.js`, `index-FfG8KGxZ.css`, `NasaMap-BnrAFxqS.js`, and both map-vendor assets.
- Responsive source contracts confirm 320 px layout support, mobile GeoJSON export and planner navigation, 54 px navigation targets, 44 px top-action targets, reduced-motion and forced-colors handling, and a labeled station CSV input.
- Controlled real-service checks for POWER history, SoilGrids, HLS point/field, and NEX are recorded separately in `NASA_LIVE_SMOKE_2026-10-01.md`; those requests are not part of this zero-external-call test suite.
- All `server/*.mjs` modules passed `node --check`; TypeScript and Vite production build passed. Upstream fetch permits remain held until response bodies finish buffering, with a configurable per-body size cap.
- Mocked load and outage resilience results are in `SERVER_LOAD_VALIDATION_2026-10-01.md`.

## Scope limits

No external requests were made by this functional suite. It does not validate live NASA payload variability, real browser interaction/accessibility, deployed TLS/proxy configuration, or multi-process capacity. Those remain staging and presentation checks.

## Re-run

From `outputs/fieldshift-react`:

```powershell
pnpm test:functional
pnpm test:load
pnpm test:shutdown
```
