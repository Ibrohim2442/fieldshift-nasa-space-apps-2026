# FieldShift validation receipt v26

Date: 30 September 2026 (Asia/Tashkent)

## Rotation-library geographic scope

- Code inspection confirms that the active pathway library contains Uzbekistan research-informed sequences and the coordinate input does not select a locally researched rotation library.
- Added an explicit scope statement to the ranking method note and the English/Uzbek rotation stop in the 90-second judge tour: the candidate sequences come from Karshi, Tashkent Region, and Khorezm field studies; outside those settings, treat them as examples, not locally validated options.
- Updated `PRESENTATION.md`, `NASA_DATA_ROADMAP.md`, `ROTATION_EVIDENCE_AUDIT.md`, `README.md`, and the bilingual judge Q&A with the same geography limit. This makes the app's global coordinate support distinct from local crop suitability.

## Build and preview boundary

- `pnpm build` passed TypeScript compilation and Vite 6.4.3 bundling (1,645 modules). Latest assets: `index-CJW-CJb7.js` (208.66 kB), `index-BuFdTJ83.css`, `map-vendor-SUIWnIc-.js`, and `map-vendor-CIGW-MKW.css`.
- No application test suite was run or added.
- The browser tool rejected access to `http://localhost:4178` because browser permission was declined. No alternate browser or command-line page inspection was used after that rejection, so there is no visual browser QA for this app-copy change. The previous 4178 HTTP 200 result predates this build.
- NASA requests were not reattempted. The latest recorded workspace evidence remains Node `fetch` `EACCES` and local HLS / POWER-history proxy HTTP 502; that is not a NASA outage determination.

## Checkpoint

- The v26 archive includes the rebuilt React source and assets, updated judge brief, presentation guide, NASA roadmap, rotation audit, handoff, v11 pitch deck, and all prior NASA data and presentation artifacts.
- Its independent verifier checks the archive sidecar and every manifest hash/size/path, requires the updated app bundle and v11 deck, and rejects `.env`, `node_modules`, or `.git` content.
- Team feedback, fresh NASA responses from a network-enabled environment, and browser visual review remain outstanding.
