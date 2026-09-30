# FieldShift validation receipt · v45

Date: 30 September 2026 (Asia/Tashkent)

## NASA POWER source checks

- Daily API query for `GWETROOT` at 41.3° N, 69.24° E, 1–7 August 2026 returned HTTP 200. Header: source MERRA2, fill value -999, UTC; parameter units `1`; seven returned daily values were 0.5; API messages empty.
- Climatology API query for `GWETROOT` at the same point returned HTTP 200. Header identifies the January 2001–December 2020 meteorological monthly climatology; parameter units `1`; all 12 monthly values are present.
- The existing parser rejects fill values because it accepts only 0–1 for `GWETROOT`. The recent-month mean requires at least 80% valid calendar-day coverage. The matched-month climatology reference now uses that same recent-month gate, so a reference is not shown alone when its recent comparator is missing.
- UI, advisor evidence card, Markdown brief, judge brief, NASA data roadmap, and demo guide use the same interpretation: MERRA-2 modeled relative saturation, 0–1, 0–100 cm root zone, and matched-month 2001–2020 model context.

## Build and review limits

- `pnpm build` passed TypeScript and Vite 6.4.3 production bundling; 1,645 modules transformed.
- Production entry asset: `assets/index-DAUg_Hdq.js` (217.11 kB as reported by Vite).
- `node --check server/advisor.mjs` and `node --check server/power-history.mjs` passed.
- No automated test suite was run. Saved browser permission blocks local UI inspection; no visual review is claimed.
- Team feedback was unavailable; pitch v13 is unchanged.

## Portable checkpoint

Checkpoint v45 and its SHA-256 sidecar are produced and checked by the included packaging and verification scripts.
