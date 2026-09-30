# FieldShift validation receipt v25

Date: 30 September 2026 (Asia/Tashkent)

## Pitch deck v11

- Slide 5 now visibly labels its Tashkent climate graphic as an **archived snapshot (29 Sep 2026)**. This matches the speaker note: the 460 mm / 16.2°C values belong to the archived 1 September 2025–31 August 2026 demo image, and the current app's paired-day count must be read live when available.
- The subtitle fits on one line at 1280×720. Same-renderer SHA-256 comparison against v10 shows slide 5 changed and slides 1–4 and 6–8 are pixel-identical. The final slide 5 render was visually inspected.
- Re-import verification confirms the visible label and the existing HLS archive, runtime-network, and POWER daily-window speaker notes. The deck retains 8 slides, both embedded native charts and workbooks, the original slide size and Segoe UI font policy. Finalization reports package-integrity, layout, chart-workbook and first-party import passes with zero findings. Native PowerPoint execution remains unverified.
- Deck SHA-256: `0cf15b5b846a65e0eeda6c3e9855657ec18ab05f184e9818a6831ee7f067ce86`.

## Running app and upstream data

- The existing port 4178 production preview returned HTTP 200 for the root, current JavaScript bundle `index-Kmz2sMRe.js`, and stylesheet `index-BuFdTJ83.css`. No React source or production assets changed in this deck increment.
- The latest recorded NASA API attempts from this workspace failed before receiving NASA HTTP responses: Node `fetch` returned `EACCES`; local HLS and POWER-history routes returned HTTP 502. This does not establish NASA service availability or outage. Fresh upstream data still needs a network-enabled recheck before presenting.

## Checkpoint

- The v25 portable archive includes the current React source/build, updated judge brief and handoff, decks through v11, v11 source and re-import verification, finalization receipt, all v11 slide renders, same-renderer v10 comparison renders, and before/after slide 5 preview/layout exports.
- The independent verifier checks the archive sidecar, each file's path/size/SHA-256, required v11 and app artifacts, and exclusion of `.env`, `node_modules`, and `.git`.
- No formal application tests were run. Team feedback, native PowerPoint opening, and live NASA requests from a network-enabled environment remain outstanding.
