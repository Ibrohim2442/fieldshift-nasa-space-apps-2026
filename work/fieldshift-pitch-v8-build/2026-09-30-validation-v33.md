# FieldShift validation receipt v33

Date: 30 September 2026 (Asia/Tashkent)

## Production source and build

- Corrected the advisor instruction in `outputs/fieldshift-react/server/advisor.mjs`: an unescaped apostrophe in the newly added NASA POWER cross-product limitation had made this `.mjs` file invalid JavaScript. The evidence wording remains explicit that daily GPM IMERG versus the coarser 2001-2020 MERRA-2 climatology is cross-product context, not a like-for-like anomaly or standalone crop recommendation.
- `node node_modules/typescript/bin/tsc -b` passed from `outputs/fieldshift-react`.
- `node --check` passed for every app `server/*.mjs` module and for the generated minified main bundle.
- Vite 6.4.3 minified production build passed with 1,645 modules. On this machine, `NODE_OPTIONS=--max-old-space-size=1536 --max-semi-space-size=64` avoided a small-young-generation allocation failure. No source-level bundler workaround was required.
- Generated HTML points to existing production assets: `index-6ROTMeOQ.js` (211,837 bytes), `index-D3qofuTK.css` (46,741 bytes), `map-vendor-SUIWnIc-.js` (297,428 bytes), and `map-vendor-CIGW-MKW.css` (15,607 bytes). The app's `dist/` now contains that minified build; the existing preview server process was left running.
- Static bundle inspection found the compiled `rainfallReferenceDifferencePct` field and cross-product / same-product-anomaly qualification. The API advisor prompt carries the same caution.
- A later retry targeting Vite's default clean `dist/` exited during transformation after a native 9.5 MB allocation failed. The previously generated minified bundle and `dist/index.html` remained intact and still reference the v33 assets. Two old, unreferenced hashed files remain in `dist/assets`; the HTML does not request them.

## Runtime and browser status

- The page was previously open at `http://localhost:4177/#top`. Browser automation to the local page was rejected by the user's saved browser permission. No other browser surface or shell/network command was used to bypass it; this receipt does not claim a visual refresh or runtime interaction check. Refresh the already-open tab to request the newly built assets.
- No fresh NASA live-data request was made. The latest recorded POWER-history and HLS proxy responses were local HTTP 502 responses; they do not establish a NASA service outage.
- Pitch deck v12 remains unchanged. No software tests were added or run; verification here is TypeScript compilation, JavaScript syntax checks, production bundling, static asset-reference inspection, and checkpoint-integrity verification.

## Checkpoint verification

- v32's archive and sidecar were independently reverified before this update: 220 entries, 219 per-file checksums and byte counts, 80 required items, and zero forbidden paths.
- The v33 ZIP and sidecar were independently verified: 226 archive entries, 225 per-file SHA-256/byte-count checks, 88 required artifacts, and zero forbidden paths. The archive digest is recorded in the adjacent `.sha256` sidecar.
