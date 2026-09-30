# FieldShift validation receipt v32

Date: 30 September 2026 (Asia/Tashkent)

## NASA POWER climatology review

- NASA POWER documents its climatology API as a pre-defined-period product and allows a custom period through `start` and `end` parameters. The FieldShift request omits those parameters.
- NASA POWER's climatology meteorology service metadata gives the default product interval as 1 January 2001 to 31 December 2020 on a global 0.5° grid. The companion radiation climatology is 1°.
- POWER identifies recent daily precipitation as GPM IMERG on a 0.1° grid. FieldShift's recent 12-month precipitation and climatology reference therefore come from different products and native grids. The displayed percent has been relabeled as a cross-product contrast, with an explicit on-screen limitation; AI context, brief export, judge guide, README, and roadmap state that it is not a like-for-like anomaly or crop prescription.
- Rotation water-fit scoring remains based on the matched-date recent rainfall minus estimated FAO-56 reference ET₀ balance; the displayed cross-product percentage does not feed the ranking.
- References: [NASA POWER Climatology API](https://power.larc.nasa.gov/docs/services/api/temporal/climatology/), [POWER meteorology climatology metadata](https://www.arcgis.com/home/item.html?id=97423bcb014a4dbbbb30a89c65e9bbcf), [POWER radiation climatology metadata](https://gis.earthdata.nasa.gov/portal/home/item.html?id=0d75022c26f844668ec99f64a0cc2f67), and [POWER data-source grids and timing](https://power.larc.nasa.gov/docs/methodology/data/sources/).

## App and browser status

- Updated `src/App.tsx`, `src/lib/power.ts`, and `server/advisor.mjs` to use cross-product wording and a validated `rainfallReferenceDifferencePct` context field. Updated README, NASA roadmap, presentation guide, bilingual judge brief, and handoff.
- The production build was not run after these source edits. The saved `dist/` files remain the previously verified bundle and do not contain the new labels; do not describe the open browser preview as displaying this source update.
- The FieldShift page was already open at `http://localhost:4177/#top`. Automated browser access was rejected by the user's saved local-page permission. No alternate browser surface or network command was used to bypass that restriction, and no visual inspection was completed.
- The last recorded preview API check returned HTTP 502 for POWER climate history and HLS point sampling. This only records the local proxy response; it does not establish a NASA outage.
- No software tests were added or run.

## Checkpoint verification

- Independent archive verification passed with `node work/fieldshift-pitch-v8-build/verify_checkpoint_v32.mjs`.
- The packager checks exact archive membership, per-file SHA-256 and byte counts, excluded paths, and round-trip content, then writes a `.sha256` sidecar. It includes 220 archive entries; all 219 file hashes and byte counts, 80 required items, and 0 forbidden paths passed verification. The archive digest is in the adjacent `.sha256` sidecar.
