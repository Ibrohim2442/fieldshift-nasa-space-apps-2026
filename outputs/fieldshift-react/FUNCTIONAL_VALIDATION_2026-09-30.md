# Functional validation record — 30 September 2026

Automated checks are intentionally described by scope; they do not prove full browser behavior or NASA service availability.

## Passed

- Coordinate parsing: accepts `(0, 0)` and exact latitude/longitude bounds; rejects blank, out-of-range, NaN, and infinite input.
- Rotation ranking: retains multiple dryland alternatives, keeps all three heuristic scores within 30–90, returns score explanations, orders each supported priority by its corresponding score, and leaves salinity fit absent when no lab ECe is entered.
- FAO-56 ET₀: plausible daily weather produces a finite non-negative estimate; invalid humidity, latitude, or missing data returns no estimate.
- GIBS metadata: NDVI layer ID/matrix and explicit/default observation dates plus VIIRS max zoom are present.
- API rejection behavior: invalid coordinates return 400; unsupported methods return 405 across POWER, SoilGrids, HLS point, HLS field, and NEX handlers; advisor status can be read without an OpenAI request.
- Proxy identity: forwarded headers are ignored by default; configured trusted hops select a validated IP and malformed forwarding falls back to the socket.
- Static deployment delivery: `/healthz`, GET/HEAD, asset caching, SPA route fallback, missing-file and traversal handling, and baseline security headers.
- Every `server/*.mjs` passed Node syntax checks.
- TypeScript project build and Vite 6.4.3 production build passed.
- Mocked 1,000-request and backpressure checks are recorded in `SERVER_LOAD_VALIDATION_2026-09-30.md`.

## Not covered yet

No browser-driven end-to-end test was run, and the NASA APIs were not contacted in these functional tests. Visible UI states, real NASA response variability, deployed HTTPS/proxy behavior, and multi-process load remain later validation gates.

## Re-run

From `outputs/fieldshift-react`, use:

```powershell
pnpm test:functional
pnpm test:load
```
