# Architecture

FieldShift is a single React application with a same-origin Node.js API. The browser owns the planning workflow and field-boundary editing; the server mediates selected external data requests, applies request controls, and serves the production build.

## Request and data flow

```text
Farmer or reviewer
        |
        v
React interface and local planning state
        |                         \
        | same-origin API          \ local calculations and exports
        v                           v
Node.js route handlers         Rotation screens, station comparison,
        |                       offline brief, and GeoJSON
        v
NASA and other documented public data services
```

1. The user supplies a location, soil and water context, previous crop, and planning priorities.
2. Local modules calculate transparent crop-pathway screens from those inputs and the available climate summary. The result is a comparative heuristic, not a calibrated agronomic model.
3. The client requests dated climate, soil, satellite, or scenario context through same-origin routes. Each response retains source status and missing-data information.
4. Field boundaries remain in the browser. The HLS field-sample route receives selected sample coordinates rather than the complete boundary geometry.
5. The client can export the evidence it has, with source, date, unit, and status details, as an offline brief or GeoJSON.

## Code map

- `src/App.tsx` composes the main planning, climate, evidence, and satellite workspaces.
- `src/lib/` contains client-side data handling, field geometry, scoring, exports, and reusable domain logic.
- `src/styles.css` and related feature styles define the application presentation and responsive behavior.
- `server/index.mjs` routes health, API, and static requests. `server/static.mjs` serves the production application.
- `server/power-climate.mjs` and `server/power-history.mjs` handle NASA POWER context.
- `server/hls.mjs`, `server/hls-field.mjs`, and related HLS modules handle point and selected-site imagery sampling.
- Other route modules handle SoilGrids context, NASA NEX context, and the optional AI advisor.
- `server/http-policy.mjs` and `server/upstream-gate.mjs` centralize HTTP safeguards and upstream concurrency controls.
- `scripts/` contains functional, mocked-load, and shutdown checks.

## Runtime modes

`pnpm run dev` starts Vite with local API middleware for development. `pnpm run build` type-checks and creates the static client in `dist/`. `pnpm start` runs the Node.js production server, which serves `dist/` and routes same-origin API requests. The server honors the platform `PORT` setting and exposes `/healthz` for health checks.

## Reliability and privacy invariants

- Keep upstream concurrency bounded and request deadlines finite. Cache only responses whose product and time semantics make reuse safe.
- Do not turn missing, invalid, stale, or failed observations into zero. Preserve these states through the interface and exports.
- Preserve provider units, date conventions, quality flags, resolution, and source attribution.
- Keep optional AI credentials on the server. The offline evidence brief must remain usable without them.
- Never describe gridded or modeled context as a field measurement, and do not describe a small set of HLS sample sites as complete field coverage.
- Test external-service behavior with controlled local fixtures; do not send stress-test traffic to public NASA services.

See [`the NASA data roadmap`](data/NASA_DATA_ROADMAP.md), [`the attribution guide`](data/NASA_DATA_ATTRIBUTION.md), and [`validation records`](validation/) before changing data integrations or performance behavior.
