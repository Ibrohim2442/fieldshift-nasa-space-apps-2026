# FieldShift validation receipt · v43

Date: 30 September 2026 (Asia/Tashkent)

## NASA POWER source verification

- Requested exact demo point (41.3, 69.24), 2001–2025, parameters PRECTOTCORR and T2M from NASA POWER Monthly Agroclimatology API.
- Direct Node `fetch`: HTTP 200, 9,826-byte response, no API messages. Units: PRECTOTCORR `mm/day`; T2M `C`.
- Each parameter contained 325 period keys: 300 monthly keys (months 01–12) plus 25 annual aggregate keys (month 13). Capture script verifies this structure before writing the source record.
- Independent annual recomputation using only months 01–12 reproduced all 25 bundled rainfall and temperature values at display precision. Precipitation applies calendar-day weighting to the mean daily rate; annual temperature is day-weighted. Month-13 API aggregates are not double-counted.
- Archived response: `power-monthly-demo-capture-2026-09-30.json`; retrieval time UTC is inside the file. SHA-256: `6231a45f978b39d9de6ba47fe21a745c8c4aa328034cc57f0ed95f9763f7a253`.
- Exact-pin POWER snapshot label and demo/research documents now use the 30 September verification date. This validation concerns the exact demo pin only; it does not certify other coordinates or the same-origin app proxy.

## Build and runtime notes

- TypeScript build passed; Vite 6.4.3 production build passed with 1,645 transformed modules.
- Current entry asset: `assets/index-Bq7HypNf.js` (214,777 bytes).
- Project Node server (`server/index.mjs`) is running on port 4177. Browser access to the local page is blocked by the saved permission, so no visual review is claimed.
- No automated test suite was run. Team feedback was unavailable; pitch v13 is unchanged.

## Portable checkpoint

Checkpoint v43 verifier output and archive digest are retained with the ZIP SHA-256 sidecar.
