# FieldShift checkpoint v16 verification

**Date:** 30 September 2026 (Asia/Tashkent)

## Judge brief research update

- The brief now maps the demo to Impact, Creativity, Validity, Relevance, and Presentation, with a specific evidence point and a claim boundary for each.
- The 2026 Field Shift challenge statement and a 2026 official local-event page were reviewed. The detailed judging guidance found during this research is the 2025 PDF; the brief labels that year and says to recheck 2026 submission/local-event instructions when published.
- The live-demo wording now distinguishes the 29 September 2026 POWER annual-history snapshot at the exact Tashkent demo pin from live daily climate and rotation-ranking inputs. Other coordinates receive no archive fallback.
- Sources: https://www.spaceappschallenge.org/2026/challenges/field-shift-adapting-farms-with-nasa-data/ ; https://www.spaceappschallenge.org/2026/local-events/ajmer/ ; https://spaceapps-v2-staging.s3.amazonaws.com/media/documents/Final_Space_Apps_2025_Judging_Guidelines_for_web.pdf

## React preview

- No React source changed during the judge-brief update. The current production build is the one validated in v15: `index-BJMxpDUv.js`, `index-By6m8r8f.css`, `map-vendor-SUIWnIc-.js`, and `map-vendor-CIGW-MKW.css`.
- The page and current assets were verified over HTTP 200 in the preceding preview check. The local HLS sample and POWER-history routes last returned HTTP 502 on 30 September; this only establishes that the preview routes did not deliver new values.
- A browser screenshot review was not completed. The CUA browser request was rejected as user-declined, and no alternate browser access path was attempted.

## Pitch deck v8

- The 8-slide deck, Uzbek speaker notes, editable charts, embedded workbooks, and final renders remain unchanged from v15.
- Existing finalizer evidence covers package integrity, slide layout, both native charts, fonts, first-party Artifact Tool import, and all 8 renders. Native PowerPoint opening was not verified.

## Checkpoint archive

- The v16 packager records a SHA-256 and byte count for every archived file except the manifest itself, loads the generated ZIP, checks each archived file against its source bytes, rejects excluded paths, and writes an archive-level `.sha256` sidecar.
