# FieldShift validation receipt v29

**Date:** 30 September 2026 (Asia/Tashkent)  
**Scope:** NASA POWER same-date rain/ET₀ aggregation, ET₀ input sanity checks, method disclosure, and portable checkpoint integrity.

## Data handling verified in source

- FAO-56 ET₀ is estimated per UTC date only when required NASA POWER inputs are present and pass plausibility checks. Rows are omitted for negative solar radiation, surface pressure outside 10–120 kPa, temperatures outside the broad −90 to 65 °C bounds, or a daily mean more than 1 °C outside the reported minimum/maximum.
- The RHmean vapor-pressure approximation follows FAO-56 Eq. 19. FAO says it is less desirable than using separate RHmax/RHmin inputs; FieldShift documents it as an approximation.
- ET₀ mean and rain-minus-ET₀ balance appear only when at least 80% of rain/mean-temperature-paired days have complete valid ET₀ inputs. Rain total, ET₀ total, balance, and pathway deficit factor share exactly those dates. ET₀ candidate/valid days are disclosed separately.
- UI, ranking rationale, bounded advisor context, Markdown brief, GeoJSON, bilingual tour, README, presentation guide, and NASA data roadmap describe the matched-date balance and the data limitations.

## Build

`pnpm build` passed: TypeScript project build completed, Vite 6.4.3 transformed 1,645 modules, and production assets were emitted. Current app bundle: `dist/assets/index-5ddPQcKC.js` (211.06 kB); stylesheet: `dist/assets/index-BuFdTJ83.css`; map assets: `map-vendor-SUIWnIc-.js` and `map-vendor-CIGW-MKW.css`.

## Review limits and sources

- Source/build verification only. No browser visual review was performed; the active `localhost:4177` tab and its served bundle were not inspected. A Vite start attempt found port 4177 occupied, but the listener owner was not verified.
- NASA values were not refreshed from live services in this workspace. Earlier `EACCES` and local proxy `502` results indicate the preview environment could not fetch upstream data, not a NASA service outage.
- NASA POWER Daily API documents per-day data and explicit UTC/LST time standards: <https://power.larc.nasa.gov/docs/services/api/temporal/daily/>.
- FAO-56 gives required Penman–Monteith inputs and recommends checking data integrity before ET₀ calculations: <https://www.fao.org/4/x0490e/x0490e07.htm> · <https://www.fao.org/4/x0490e/x0490e0m.htm>.
- FAO-56 identifies the RHmean equation (Eq. 19) as less desirable than using RHmax/RHmin: <https://www.fao.org/4/x0490e/x0490e07.htm>.
- ET₀ remains a derived standard-grass reference estimate, not crop water need, irrigation requirement, effective rainfall, or root-zone storage.
- Pitch deck v11 is unchanged. Team feedback, live-NASA rechecks, browser visual review, and native PowerPoint opening remain pending.

The v29 checkpoint includes this receipt and an independent manifest verifier.

