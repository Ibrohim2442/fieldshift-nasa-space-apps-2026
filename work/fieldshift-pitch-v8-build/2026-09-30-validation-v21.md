# FieldShift validation receipt v21

Date: 30 September 2026 (Asia/Tashkent)

## Daily NASA POWER handling

- Paired daily rows must have an 8-digit date within the previous 12 complete calendar months, finite nonnegative precipitation, and a paired mean temperature from -80 to 65 °C.
- The existing 300-valid-day minimum remains. `validDays` and `expectedDays` are now visible as count and percentage in the climate panel, score rationale, local/advisor evidence, Markdown brief, and GeoJSON summary.
- Rain total, mean temperature, low-rain-day count, GDD, and dry-spell detection use the validated paired rows. Missing calendar dates reset the dry-spell counter.
- Coverage refers only to the paired rain/mean-temperature rows. Optional parameter coverage for ET₀, VPD, solar radiation, heat days, and root wetness remains separately guarded by its existing minimum-valid-row rules.
- No ranking formula or crop sequence was changed; water-fit rationale now reports data coverage.

## Build and preview

- `pnpm build` passed: TypeScript compilation and Vite 6.4.3 production build completed.
- Current assets: `dist/assets/index-DvKRXrlO.js` (206,473 bytes), `dist/assets/index-BuFdTJ83.css` (46,644 bytes), `dist/assets/map-vendor-SUIWnIc-.js`, and `dist/assets/map-vendor-CIGW-MKW.css`.
- The current server is running on port 4178. The root page, current JavaScript, and CSS returned HTTP 200.
- Live local proxy checks at the exact Tashkent demo coordinate returned HTTP 502 for `/api/hls-sample` and `/api/power-climate-history`. This records that the local routes did not deliver fresh responses; it does not prove a NASA service outage.
- `.env` is absent. The offline rules-based brief remains available; the optional generative AI advisor is not configured.
- No formal tests were run or added. Screenshot-level visual review remains pending; the computer-use route was previously denied. No team feedback was available for this update.

## Files changed for v21

- `outputs/fieldshift-react/src/lib/power.ts`
- `outputs/fieldshift-react/src/lib/rotations.ts`
- `outputs/fieldshift-react/src/App.tsx`
- `outputs/fieldshift-react/server/advisor.mjs`
- `outputs/fieldshift-react/README.md`
- `outputs/fieldshift-react/PRESENTATION.md`
- `outputs/fieldshift-react/NASA_DATA_ROADMAP.md`
- `outputs/fieldshift-react/HANDOFF.md`

