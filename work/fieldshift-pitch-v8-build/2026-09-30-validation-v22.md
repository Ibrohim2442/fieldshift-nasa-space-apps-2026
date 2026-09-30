# FieldShift validation receipt v22

Date: 30 September 2026 (Asia/Tashkent)

## Daily NASA POWER evidence and demo flow

- The paired-day quality rules and paired-only daily rain, mean-temperature, and dry-spell summaries are recorded in `2026-09-30-validation-v21.md` and carried forward unchanged.
- The climate panel, selected water-fit score rationale, local evidence brief, optional AI context, Markdown export, and GeoJSON summary show the valid paired rain/mean-temperature count and expected calendar-day denominator.
- The live 90-second English/Uzbek judge tour now states the paired-day coverage count and its meaning. The bilingual judge brief includes a short data-coverage cue and explicitly limits the count to the rain/temperature pair.
- The coverage percentage describes paired daily rain and mean-temperature availability. It is not a measure of complete coverage for optional ET0, VPD, solar, heat, or root-wetness inputs, and it does not change the ranking formula.

## Build and preview

- `pnpm build` passed: TypeScript compilation and Vite 6.4.3 production build completed.
- Current assets: `dist/assets/index-cq8yWhh6.js` (206,802 bytes), `dist/assets/index-BuFdTJ83.css` (46,644 bytes), `dist/assets/map-vendor-SUIWnIc-.js`, and `dist/assets/map-vendor-CIGW-MKW.css`.
- The production server on port 4178 served the root page, current JavaScript, and CSS with HTTP 200.
- Live local proxy checks at the exact Tashkent demo coordinate returned HTTP 502 for `/api/hls-sample` and `/api/power-climate-history`. This records that the local routes did not deliver fresh responses; it does not prove a NASA service outage. Use only exact-pin dated archive fallbacks already labeled in the app.
- `.env` is absent. The offline rules-based brief remains available; the optional generative AI advisor is not configured.
- No formal tests were run or added. Screenshot-level visual review remains pending; the computer-use route was previously denied. No team feedback was available for this update.

## Checkpoint lineage

- v20 remains intact as the POWER missing-value hardening checkpoint.
- v21 remains intact with paired-day coverage in the app, exports, and research docs.
- v22 adds the bilingual judge-tour and briefing cue, current handoff instructions, and the latest production assets.

