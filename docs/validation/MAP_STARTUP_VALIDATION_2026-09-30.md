# Deferred NASA map startup validation — 30 September 2026

## Change

Leaflet and React Leaflet are now loaded through a dynamic import only after the map region is within 500 CSS pixels of the viewport. The map placeholder preserves the 315 px map frame, announces that the map is loading later, and leaves all existing layer controls, GIBS dates, location picking, and field-boundary sampling paths intact. Browsers without `IntersectionObserver` immediately load the map.

GIBS layer IDs, tile matrix names, formats, max zoom levels, and default observation-date helpers live in `src/lib/gibsLayers.ts`, which has no Leaflet dependency.

## Verification

- TypeScript project build: `tsc -b` — passed.
- Production bundle: Vite 6.4.3 — passed (1,647 modules).
- Node used `--max-old-space-size=1536` to bound build memory.
- `dist/assets/index-CmOQUKoC.js`: 217,740 bytes; 64.85 kB gzip.
- `dist/assets/NasaMap-Bk7kDu6N.js`: 2,170 bytes; 1.17 kB gzip (dynamic map entry).
- `dist/assets/map-vendor-SUIWnIc-.js`: 297,428 bytes; 90.87 kB gzip.
- `map-vendor-SUIWnIc-.js` is not a static dependency of `index-CmOQUKoC.js`; it is imported by the dynamic map entry. This confirms deferred download and execution wiring in the generated bundle.

## Limits

No browser performance trace was collected, so no numeric RAM reduction is claimed. The change defers map-library download and initialization; it does not remove features or move this browser app's rendering work to the device NPU. NASA endpoints were not used by this build verification.
