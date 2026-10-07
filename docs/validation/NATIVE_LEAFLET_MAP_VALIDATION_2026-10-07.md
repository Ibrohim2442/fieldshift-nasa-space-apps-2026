# Native Leaflet map migration validation

**Date:** 7 October 2026  
**Scope:** Replace the `react-leaflet` adapter with the project's direct Leaflet dependency while preserving the existing NASA map workflow. The original app behavior and NASA data requests were kept intact.

## Implementation

- `NasaMap` now owns Leaflet map creation and cleanup directly. It retains the OpenStreetMap base layer, NASA GIBS WMTS overlays, the VIIRS WMS overlay, NASA/OSM attribution, date updates, zoom and scale controls, field marker, location selection, and field-boundary drawing.
- The map host keeps a stable React `className`; location-picking mode toggles its CSS class through the DOM class list so React does not erase Leaflet's runtime classes during rerenders.
- `react-leaflet@4.2.1` and `@react-leaflet/core@2.1.0` were removed from `package.json`, `pnpm-lock.yaml`, and the installed dependency tree. The app continues to use `leaflet@1.9.4`, whose installed manifest declares `BSD-2-Clause`.
- NASA GIBS map-layer URL and rendering settings are centralized in `src/lib/gibsLayers.ts` and checked by the functional suite for all ten layer choices, including WMTS/WMS protocol, date, attribution, zoom range, opacity, matrix level, and native zoom.

## Verification

- `pnpm install --frozen-lockfile` completed successfully.
- `pnpm build` completed successfully with separate `NasaMap` and direct Leaflet vendor chunks.
- `pnpm test:functional` passed with zero external calls. It checks that React-Leaflet stays out of the dependency graph and that all ten NASA map layers retain their expected rendering configuration.
- `pnpm test:load` passed using fully mocked upstreams: 1,000/1,000 production-router requests returned HTTP 200 in the same-key burst; POWER provider concurrency stayed at five; the isolated server child peaked at 234,315,776 bytes RSS during the recorded burst.
- `pnpm test:shutdown` passed its graceful-drain and bounded-deadline cases with mocked upstreams.
- Browser review on a temporary local Vite session showed one Leaflet map, the marker, OSM tiles, NASA VIIRS WMS tiles, and both map controls. Selecting a map point updated the coordinates. The picker cursor remained crosshair while Leaflet's container class survived React rerenders.
- Boundary drawing produced three corners, rejected an outline beyond the app's 20 km demo limit, accepted a smaller outline, showed 12 in-field sample sites, rendered its polygon, and removed it when cleared. No browser console errors were recorded for the map.
- The temporary browser tab and local server were closed after verification.

## Provider behavior observed during browser review

The manual browser check used the demo's public Central Asia coordinates and made live NASA and OSM requests. NASA POWER and GIBS returned usable results, including loaded VIIRS WMS tiles. NASA NEX returned a fetch failure and one HLS scene-discovery request timed out after 45 seconds; the app showed those sources as unavailable and the map remained usable. These are live-provider observations, not deterministic test results.

## License follow-up

The two React-Leaflet packages identified in the 1 October snapshot are no longer present in the current app dependency graph. The current package-manager metadata inventory is [third-party-license-inventory-2026-10-07.json](../governance/third-party-license-inventory-2026-10-07.json): 84 package/version pairs, including 16 production pairs, with no `Hippocratic-2.1` declaration. This resolves the identified adapter dependency concern for the current tree; it does not complete license-text, asset, dataset, tile-service, project-ownership, or event-reuse clearance. See the [NASA submission license recheck](../governance/NASA_SUBMISSION_LICENSE_RECHECK_2026-10-07.md).
