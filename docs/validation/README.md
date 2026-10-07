# Validation records

Each report is a dated snapshot of a specific build, environment, data point, or test run. Live NASA and Netlify behavior can change. Read the report’s scope and limitations before applying its results to a later release. The machine-readable test outputs are stored in the results folder.

## Hosted deployment and user workflows

- [Netlify deployment validation — 7 October](NETLIFY_DEPLOYMENT_2026-10-07.md): production URL, health route, assets, API guards, and hosted data workflows.
- [End-to-end local and Netlify parity — 7 October](END_TO_END_DEPLOY_PARITY_2026-10-07.md): matched planner, climate, map, sampling, station-comparison, and export workflows at the Tashkent demo point.
- [Responsive and navigation validation — 7 October](RESPONSIVE_VALIDATION_2026-10-07.md): reviewed viewport layouts and section navigation in one browser engine.
- [Native Leaflet map validation — 7 October](NATIVE_LEAFLET_MAP_VALIDATION_2026-10-07.md): migration checks, map interactions, boundary sampling, and live-provider limits.

## Functional and reliability checks

- [Functional and production-preview validation — 7 October](FUNCTIONAL_VALIDATION_2026-10-07.md): local build and regression checks, Netlify adapter tests, preview routing, and scope limits.
- [Mocked server-load validation — 7 October](SERVER_LOAD_VALIDATION_2026-10-07.md): bounded local request and outage tests. No public NASA service received generated load.
- [NASA POWER live smoke check — 7 October](NASA_POWER_LIVE_SMOKE_2026-10-07.md): one low-volume local request and its returned data coverage.
- [Container build attempt and hosted CI follow-up — 7 October](CONTAINER_BUILD_ATTEMPT_2026-10-07.md): local Docker Desktop failure and separate successful hosted image checks.

## Earlier dated records

- [Functional validation — 1 October](FUNCTIONAL_VALIDATION_2026-10-01.md) and [30 September](FUNCTIONAL_VALIDATION_2026-09-30.md)
- [Mocked server-load validation — 1 October](SERVER_LOAD_VALIDATION_2026-10-01.md) and [30 September](SERVER_LOAD_VALIDATION_2026-09-30.md)
- [Controlled NASA and SoilGrids smoke check — 1 October](NASA_LIVE_SMOKE_2026-10-01.md)
- [Responsive validation — 1 October](RESPONSIVE_VALIDATION_2026-10-01.md)
- [Container deployment preparation — 1 October](CONTAINER_DEPLOYMENT_2026-10-01.md)
- [Deferred NASA map startup validation — 30 September](MAP_STARTUP_VALIDATION_2026-09-30.md)

Automated load, outage, and shutdown tests use local fixtures. Do not stress-test public NASA services. A successful HTTP response confirms transport for that request; it does not, by itself, prove usable pixels, field-scale accuracy, scientific suitability, or future availability.
