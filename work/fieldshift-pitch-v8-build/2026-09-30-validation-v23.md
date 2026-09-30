# FieldShift validation receipt v23

Date: 30 September 2026 (Asia/Tashkent)

## NASA POWER recency interpretation

- Rechecked the official NASA POWER data-source documentation on 30 September 2026: daily precipitation is GPM IMERG at 0.1°; the recent UTC series can contain both Late and Final Run values; NASA recommends ending precipitation climate-trend analysis about 3.5 months behind near-real-time.
- NASA documents a separate meteorology stream: MERRA-2 values are periodically updated and recent GEOS-IT values are appended; the recommended meteorological trend cutoff is about two months behind near-real-time.
- FieldShift's previous-12-complete-month daily series is explicitly presented as recent-condition screening, not a finalized climate trend. Longer descriptive slopes use the separate POWER Monthly API, and do not affect crop ranking.
- The caveat and NASA source link now appear in the climate note/source links, the English/Uzbek demo tour, the local Markdown brief, the GeoJSON evidence properties, README, presentation guide, NASA data roadmap, and bilingual judge brief.

## Network diagnosis

- A direct Node v24.19.0 `fetch` to the public NASA POWER Monthly endpoint failed with system error code `EACCES`; no HTTP response was received.
- The active 4178 server logged the same `fetch failed` condition on POWER, HLS, and NEX routes. Its HLS and POWER-history preview routes returned HTTP 502. This is a restriction on outbound network access from this workspace process, not evidence of a NASA outage.
- The active production preview itself returned HTTP 200 for the root page, the current JavaScript asset, and the stylesheet.
- A network permission request returned no grant. Live upstream refresh remains to be rechecked from a network-enabled environment. The exact-pin HLS and POWER annual-history snapshots retain their dated/archive labels.

## Build and verification

- `pnpm build` passed: TypeScript compilation and Vite 6.4.3 production build completed.
- Current assets: `dist/assets/index-Kmz2sMRe.js` (208,105 bytes), `dist/assets/index-BuFdTJ83.css` (46,644 bytes), `dist/assets/map-vendor-SUIWnIc-.js`, and `dist/assets/map-vendor-CIGW-MKW.css`.
- No formal tests were run or added. Screenshot-level visual QA and team feedback remain outstanding.

