# NASA Space Apps submission license recheck

**Source review date:** 7 October 2026  
**Scope:** Recheck the official 2026 Participant Terms, the OSI approved-license catalog, and the exact upstream manifests for the map packages identified in the 1 October inventory. This is an engineering evidence note, not legal advice or a legal determination.

## Results

- The [2026 NASA Space Apps Participant Terms](https://www.spaceappschallenge.org/legal/) remain the governing source reviewed here and show an update date of 7 August 2026. They say challenge-created original content must be freely available without restriction or licensed as open source under the OSI definition. If a specific OSI-compliant license is not specified, NASA says it will distribute that original content under Apache 2.0.
- The Terms separately require non-NASA Solution Materials, including code and data, to be freely and publicly available without restriction or, at minimum, licensed as open source under the OSI definition. Applicable licenses must be documented, every source used must be cited, and submitters must have sufficient rights to authorize publication and use.
- The exact [React-Leaflet v4.2.1 manifest](https://github.com/PaulLeCam/react-leaflet/blob/v4.2.1/packages/react-leaflet/package.json) declares `Hippocratic-2.1`. Its dependency, [`@react-leaflet/core` v2.1.0 manifest](https://github.com/PaulLeCam/react-leaflet/blob/v4.2.1/packages/core/package.json), declares the same identifier.
- The [OSI approved-license catalog](https://opensource.org/licenses) reviewed on this date contains no `Hippocratic-2.1` entry. The [SPDX record](https://spdx.org/licenses/Hippocratic-2.1.html) identifies the license, but an SPDX identifier is not evidence of OSI approval. This establishes a compatibility question to resolve; it does not determine the legal scope or effect of either package license.
- The NASA terms describe original team-created content and third-party Solution Materials in separate provisions. Do not treat NASA's Apache 2.0 default for original content as a clearance or replacement license for third-party dependencies.
- `react-leaflet` is the app's React map integration and is used with Leaflet interactions. Replacing it may affect map rendering, layer selection, zoom and scale controls, location picking, boundary drawing, markers, and overlays. No dependency or application code was changed during this source review.

## Open decisions and work

1. The copyright owners must choose and document the project's license and confirm that they have authority to submit and publish all team-created material. No root project license has been selected or added.
2. After choosing the event, ask its Local Lead whether pre-event research and code may be reused and whether the selected event has additional submission rules.
3. The implementation follow-up removed `react-leaflet@4.2.1` and `@react-leaflet/core@2.1.0` from the current dependency tree and verified the existing map workflow; see [native Leaflet map validation](../validation/NATIVE_LEAFLET_MAP_VALIDATION_2026-10-07.md). The specific adapter-package compatibility concern no longer applies to this tree. This change is not a complete license clearance.
4. Complete a license-text and provenance review for all installed packages, bundled assets, fonts, icons, map tiles, NASA and partner datasets, and other sources. The current [7 October package-manager inventory](./third-party-license-inventory-2026-10-07.json) and 1 October installed-manifest inventory are metadata evidence, not that complete review.

## Sources

- [NASA Space Apps 2026 Participant Terms](https://www.spaceappschallenge.org/legal/), updated 7 August 2026.
- [OSI approved licenses](https://opensource.org/licenses), catalog reviewed 7 October 2026.
- [SPDX Hippocratic-2.1 record](https://spdx.org/licenses/Hippocratic-2.1.html).
- [React-Leaflet v4.2.1 package manifest](https://github.com/PaulLeCam/react-leaflet/blob/v4.2.1/packages/react-leaflet/package.json).
- [React-Leaflet core v2.1.0 package manifest](https://github.com/PaulLeCam/react-leaflet/blob/v4.2.1/packages/core/package.json).

Recheck the official terms and the selected Local Event guidance before submission because event instructions and source pages can change.

## Implementation follow-up — 7 October 2026

After the source recheck above, the app moved from the React-Leaflet adapter to its direct `leaflet@1.9.4` dependency. The current package-manager report includes 84 package/version pairs and 16 production pairs, with no `Hippocratic-2.1` declaration. The original 1 October audit remains a point-in-time snapshot. Map behavior and the current inventory are recorded in [native Leaflet map validation](../validation/NATIVE_LEAFLET_MAP_VALIDATION_2026-10-07.md) and [the 7 October package inventory](./third-party-license-inventory-2026-10-07.json).
