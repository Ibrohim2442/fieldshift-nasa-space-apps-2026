# FieldShift validation receipt v24

Date: 30 September 2026 (Asia/Tashkent)

## Pitch deck v10

- The v10 deck changes speaker notes on slides 5 and 6 while preserving the eight slide visuals and both embedded chart workbooks.
- Slide 5 speaker notes explicitly identify its 460 mm rainfall and 16.2°C temperature values as archived screenshot values, direct presenters to take paired-day coverage from the current app, and distinguish the 12-complete-month daily screen from finalized trend analysis. It keeps the longer slopes tied to the separate POWER Monthly endpoint.
- Slide 6 speaker notes distinguish this workspace's Node `EACCES` / local proxy `502` failures from NASA service availability.
- Finalization recorded SHA-256 `f150a3bc3ca861973f9626e262b180538f5b251531ec203b2b8bf66e1b8768ac`, 8 slides, package-integrity pass, layout pass, both chart workbooks present, font-policy pass, and successful first-party Artifact Tool import. Native PowerPoint execution was not verified.
- The note verifier passed. Re-rendered v9 and v10 through the same renderer at the same dimensions; all 8 slide PNGs were pixel-identical by SHA-256. The v10 render was also visually inspected.
- Updated the bilingual judge brief and continuation handoff to point to v10 and state the date/coverage caveats.

## Running app and upstream data

- The production preview at `http://localhost:4178/` returned HTTP 200 for the root, current JavaScript bundle `index-Kmz2sMRe.js`, and stylesheet `index-BuFdTJ83.css`.
- The latest recorded live API attempt in this workspace failed before receiving NASA HTTP responses: Node `fetch` returned `EACCES`, while local HLS and POWER-history proxy routes returned HTTP 502. This identifies a local outbound-network restriction; it does not establish NASA service availability or outage. Recheck upstream data from a network-enabled environment before a live-data presentation.
- No React source changed in this deck-only increment; the current production build remains the v23 app build.

## Checkpoint

- The v24 portable archive includes the current React source/build, updated judge brief and handoff, v10 deck and its source, note/layout/finalization evidence, all eight v10 renders and matching v9 same-renderer comparison renders, previous research artifacts, and checksum manifest.
- The independent checkpoint verifier validates the archive sidecar, every manifest path/size/SHA-256, required v10/app artifacts, and the absence of `.env`, `node_modules`, and `.git` entries.
- No formal application tests were added or run. Team feedback, native PowerPoint opening, and fresh upstream NASA data in a network-enabled environment remain outstanding.
