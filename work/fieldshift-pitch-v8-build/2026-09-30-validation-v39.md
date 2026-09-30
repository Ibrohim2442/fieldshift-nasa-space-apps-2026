# FieldShift validation receipt v39

Date: 30 September 2026 (Asia/Tashkent)

- Reviewed FieldShift's FAO ECe threshold/slope entries against the FAO table. Generic canola was incorrectly mapped to the *B. napus* values even though the crop catalog does not identify canola species and FAO reports different *B. rapa* values.
- Removed generic canola from the optional salinity-response table so those phases do not contribute unsupported numeric coverage or fit. Added visible methodology disclosure in the app, a judge Q&A cue, and a source-grounded note in `ROTATION_EVIDENCE_AUDIT.md`.
- TypeScript compilation completed successfully.
- Vite 6.4.3 minified production build completed successfully after transforming 1,645 modules. `dist/index.html` references `index-Bf4BP7Mh.js` (211,989 bytes), the two existing CSS assets, and the current map vendor bundle.
- Browser visual verification remains unavailable under the saved local-page permission. Checkpoint v39 is independently verified for manifest membership, file hashes/sizes, required artifacts, and forbidden paths.
