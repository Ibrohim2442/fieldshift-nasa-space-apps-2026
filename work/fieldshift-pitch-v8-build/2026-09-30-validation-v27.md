# FieldShift validation receipt v27

**Date:** 30 September 2026 (Asia/Tashkent)  
**Scope:** Same-date NASA POWER rain and reference ET₀ accounting, visible coverage, exports, advisor context, and checkpoint packaging.

## Changes verified in source

- ET₀ is estimated for each rain/mean-temperature paired UTC date only when temperature minimum/maximum/mean, relative humidity, wind, shortwave radiation, and surface pressure are all valid.
- ET₀ mean, rain on ET₀-complete dates, and rain-minus-ET₀ balance are exposed only when at least 80% of paired rain/mean-temperature dates have valid ET₀ inputs. The balance is the sum of each matched day's precipitation minus that day's ET₀; it no longer multiplies an ET₀ mean from a subset across all paired dates.
- The pathway deficit factor now compares matched-date rain with ET₀ reconstructed from the matched-date balance. The rationale distinguishes rain/temperature coverage from ET₀ complete-input coverage and describes the threshold behavior.
- The app climate note, 90-second English/Uzbek tour, advisor's bounded numeric context and instructions, Markdown brief, GeoJSON evidence, README, presentation notes, and NASA data roadmap state the matched-date basis and coverage.

## Build

`pnpm build` passed: TypeScript project build completed, Vite 6.4.3 transformed 1,645 modules, and production assets were emitted. Current app bundle: `dist/assets/index-DxX95Un3.js` (210.81 kB); current stylesheet: `dist/assets/index-BuFdTJ83.css`; map vendor assets remain `map-vendor-SUIWnIc-.js` and `map-vendor-CIGW-MKW.css`.

The v27 checkpoint packager completed and round-tripped every input file. Its independent verifier passed with 177 archive entries, 176 per-file SHA-256 checks, 49 required artifacts, zero forbidden paths, and a matching external SHA-256 sidecar.

## Review limits and evidence

- This is a source and build verification. No browser visual review was performed; the computer-use browser review had previously been declined, and the current foregrounded `localhost:4177` tab was not inspected. A start attempt using Vite's runner config loader found port 4177 already occupied; process ownership and served bundle were not verified.
- NASA live values were not refreshed in this workspace. Earlier upstream `EACCES` and local proxy `502` results indicate unavailable network access from the preview environment, not a NASA service outage.
- NASA POWER documents Daily API time standards and parameter sources: <https://power.larc.nasa.gov/docs/services/api/temporal/daily/> and <https://power.larc.nasa.gov/docs/methodology/data/sources/>. FAO-56 describes the reference ET method and input handling: <https://www.fao.org/4/x0490e/x0490e06.htm>.
- ET₀ remains a derived standard-grass reference estimate with humidity/elevation approximations, not crop water need, irrigation requirement, effective rainfall, or root-zone storage.
- NASA Space Apps pitch deck v11 was preserved unchanged. Team feedback, native PowerPoint opening, and live-NASA rechecks remain pending.
