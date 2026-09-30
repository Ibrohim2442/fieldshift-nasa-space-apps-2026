# FieldShift checkpoint v17 verification

**Date:** 30 September 2026 (Asia/Tashkent)

## NASA HLS exact-pin archive fallback

- Added an HLS point snapshot fallback only for the exact default demo point, 41.300000, 69.240000, and only when a live request fails or cannot be validated. Successful live responses, including `no-clear-pixel`, take precedence.
- The snapshot source is the saved successful NASA response at `../../work/fieldshift-pitch-v4-build/hls-snapshot-41.3-69.24.json`, verified 29 September 2026. The source response contains two paired Landsat L30 point observations (25 May and 10 June), four searched scenes, two no-pair scenes, and zero scene/catalog failures.
- A later successful request on 29 September returned the same latest 10 June pair with three no-pair scenes. Scene availability varied. The fixture preserves the earlier saved response exactly instead of combining counts from separate requests.
- The UI labels the fallback `ARCHIVE`, displays verification date and dynamic pixel age, and says the request did not return usable data. Advisor context, downloaded Markdown, and GeoJSON preserve the fallback status and provenance. It is not a crop diagnosis, polygon sample, or rotation-score input; other coordinates receive no HLS fallback.
- The same-origin HLS sample and POWER history routes both returned HTTP 502 during the latest local recheck on 30 September. This only means the preview routes did not deliver fresh responses.

## React preview

- `pnpm build` passed TypeScript compilation and Vite 6.4.3 production bundling.
- Built assets: `index-BGGtaiGB.js`, `index-BuFdTJ83.css`, `map-vendor-SUIWnIc-.js`, and `map-vendor-CIGW-MKW.css`.
- The page and all four current assets (`index-BGGtaiGB.js`, `index-BuFdTJ83.css`, `map-vendor-SUIWnIc-.js`, and `map-vendor-CIGW-MKW.css`) returned HTTP 200 from the port-4177 preview. The served app bundle contains the HLS snapshot date, scene IDs, values, and archive response marker; the stylesheet contains the archive-note styling.
- Browser screenshot review was not completed. The CUA browser request was rejected as user-declined; no alternate browser access path was attempted.
- No formal test suite was run.

## Judge materials and deck

- The judge brief now includes the five-criterion crosswalk and distinguishes the saved two-of-four HLS response from the later one-of-four refresh and v8 deck capture.
- Deck v8 is unchanged: its dated visual evidence and 29 September note are retained. The existing finalizer receipt covers editable chart workbooks and all eight slide renders; native PowerPoint opening was not verified.

## Checkpoint archive

- The v17 packager includes the HLS response JSON, its typed fixture implementation, current app/build, updated judge brief and research docs, source chart workbooks, pitch decks v3-v8, validation material, and slide renders.
- It hashes every included file, reopens the ZIP, verifies round-trip hashes and the file list, rejects `.env`, `node_modules`, and `.git` paths, and writes an archive-level SHA-256 sidecar.
