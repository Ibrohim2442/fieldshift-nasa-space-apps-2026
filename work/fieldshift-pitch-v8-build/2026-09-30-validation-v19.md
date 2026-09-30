# FieldShift validation v19

**Date:** 30 September 2026 (Asia/Tashkent)

## Freshness and source audit

- Read the current app code: the exact-pin HLS archive is selected only in the rejected-request/invalid-response catch path. Resolved live responses, including `no-clear-pixel` and partial samples, remain unchanged.
- Aligned the NASA data roadmap wording with that behavior. The 29 September fixture remains two paired observations from four scenes, two no-pair scenes, and zero request failures; it is never applied to another coordinate, a polygon, or rotation scores.
- Reopened NASA's POWER Monthly and HLS status documentation. POWER says monthly meteorological series come from MERRA-2 through the previous year and remain at original source resolution. HLS describes nominal 1.7-day processing as conditional on timely Level-1 and auxiliary inputs, and says historical HLS-VI processing is underway for completion in 2026.
- Current local preview root returned HTTP 200. Current `/api/hls-sample?latitude=41.3&longitude=69.24` and `/api/power-climate-history?latitude=41.3&longitude=69.24` returned HTTP 502 with generic unavailable messages. This establishes the preview routes did not return current data; NASA upstream availability was not established.
- No new NASA numeric observation was verified. The captured historical values remain explicitly dated.

## Presentation and checkpoint

- Pitch deck v9 and its rendering/validation remain unchanged from v18: 8/8 slide renders match v8 byte-for-byte; speaker-note provenance was re-imported and verified; native PowerPoint opening was not verified.
- Updated judge brief, roadmap, and handoff are included in checkpoint v19.
- No app code changed in this documentation audit, so no new production build was required. No formal test suite was run.
