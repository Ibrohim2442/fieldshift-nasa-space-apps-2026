# FieldShift validation receipt · v42

Date: 30 September 2026 (Asia/Tashkent)

## Scope

Corrected NASA EONET response-count handling across the React experience, AI-advisor context, downloadable brief, GeoJSON evidence packet, project README, live-demo guide, and judge brief.

## Evidence

- NASA EONET v3 docs describe `limit` as limiting the number of events returned: https://eonet.gsfc.nasa.gov/docs/v3 . The client requests at most 100 and separately displays at most four.
- EONET parsing now counts all valid matching records in the returned response, flags a raw response that reaches the 100-record cap, and preserves zero-result semantics without implying hazard absence.
- Advisor input validation accepts integer EONET counts from 0 to 100 and includes the response-cap flag; the model prompt explains both the display and query limits.
- `pnpm build` completed successfully: TypeScript project build passed; Vite 6.4.3 transformed 1,645 modules. Production entry asset: `assets/index-DaFnBV70.js` (214,780 bytes).
- The project Node server (`server/index.mjs`) is running on port 4177 and serves `dist/` plus its local API handlers. Startup succeeded; browser access remains blocked by the saved local-page permission, so runtime UI/API behavior was not browser-verified.
- No automated test suite was run. Browser visual review was blocked by the saved local-page permission, so no visual claim is made.
- Team feedback was unavailable during this checkpoint; the existing pitch was not changed.

## Portable checkpoint

The independent verifier confirmed 302 archive files; all 301 non-manifest per-file hashes and byte counts verified; 143 required items present; zero forbidden paths. The verifier's required production JS asset was updated from a prior build hash to the v42 build filename before packaging. The archive SHA-256 is stored in its adjacent `.sha256` sidecar.
