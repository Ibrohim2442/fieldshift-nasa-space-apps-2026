# FieldShift validation receipt · v46

Date: 30 September 2026 (Asia/Tashkent)

## NASA POWER metadata and safeguards

- Reproducible direct API capture: `capture_power_daily_units.mjs`; request and response metadata are saved in `power-daily-units-capture-2026-09-30.json`.
- The Daily API returned HTTP 200 (v2.10.0) for nine AG parameters at 41.3° N, 69.24° E, 1–3 August 2025. Units: `PRECTOTCORR` mm/day, `T2M` / `T2M_MAX` / `T2M_MIN` C, `RH2M` %, `WS2M` m/s, `ALLSKY_SFC_SW_DWN` MJ/m^2/day, `PS` kPa, `GWETROOT` 1. The response supplies source list, UTC time standard, and fill value -999.
- The parser requires correct metadata units for core rainfall and mean temperature before calculating climate values. Optional data with missing or unexpected units are omitted, including each input to FAO-56 ET₀. Sentinel and numeric plausibility checks remain active.
- Climatology data are used only if the response is error-free and its header confirms the January 2001–December 2020 period. Each parameter is checked against its expected unit before use.

## Build and review limits

- `pnpm build` passed TypeScript and Vite 6.4.3 production bundling; 1,645 modules transformed.
- Production entry asset: `assets/index-C3PVDqlH.js` (217,530 bytes).
- No automated test suite was run. Saved browser permission blocks local UI inspection; no visual review is claimed.
- Team feedback was unavailable; pitch v13 is unchanged.

## Portable checkpoint

Checkpoint v46 and its SHA-256 sidecar are produced and independently checked by the included packaging and verification scripts.
