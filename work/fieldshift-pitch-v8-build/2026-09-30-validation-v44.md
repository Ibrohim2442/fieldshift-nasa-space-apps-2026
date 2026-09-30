# FieldShift validation receipt · v44

Date: 30 September 2026 (Asia/Tashkent)

## NASA evidence and handling

- NASA GMAO MERRA-2 FAQ defines GWETROOT as dimensionless relative saturation for the 0–100 cm root zone, with 0 water-free and 1 saturated: https://gs6101-gmao.gsfc.nasa.gov/gmao-products/merra-2/faq_merra-2/ .
- NASA POWER documents native MERRA-2 meteorology resolution as 0.5° × 0.625°: https://power.larc.nasa.gov/docs/methodology/data/sources/ .
- The POWER parser now date-bounds GWETROOT values, tracks latest-month valid and expected daily values, and emits its mean only at ≥80% daily coverage.
- UI labels the value as a monthly mean and shows the month, relative-saturation meaning, grid scale, matched-month climatology, valid/expected coverage, and distinction from SMAP/field measurement.
- The rules-based brief and GeoJSON carry the coverage counts and minimum threshold. The advisor receives allowlisted integer counts, validates their relationship and coverage, and suppresses the monthly value if incomplete or below threshold; its prompt prohibits treating an omitted value as zero.
- README, live-demo guide, research roadmap, and bilingual judge brief now describe the same interpretation.

## Build and review limits

- `pnpm build` passed TypeScript and Vite 6.4.3 production bundling; 1,645 modules transformed.
- Production entry asset: `assets/index-Bt2D8EEr.js` (216,702 bytes).
- `node --check server/advisor.mjs` and `node --check server/power-history.mjs` passed.
- No automated test suite was run. The saved browser permission blocks local UI inspection, so no visual review is claimed.
- Team feedback was unavailable; pitch v13 is unchanged.

## Portable checkpoint

Checkpoint v44 and its SHA-256 sidecar are produced and checked by the included packaging and verification scripts.
