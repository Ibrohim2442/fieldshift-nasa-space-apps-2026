# NASA Space Apps submission license audit

**Snapshot:** 1 October 2026  
**Purpose:** Identify release work required before FieldShift can be submitted under the NASA Space Apps 2026 Participant Terms. This is an engineering inventory, not legal advice or a legal determination.

**Source recheck:** See the [7 October 2026 follow-up](./NASA_SUBMISSION_LICENSE_RECHECK_2026-10-07.md) for a fresh review of NASA terms, the OSI catalog, and the pinned React-Leaflet manifests. The findings below remain the dated 1 October snapshot.

## Official requirement

The [2026 NASA Space Apps Participant Terms](https://www.spaceappschallenge.org/legal/) (updated 7 August 2026) say original content created for the challenge must be freely available without restriction or licensed under an OSI-compliant license. They also require non-NASA solution materials, including code and data, to be freely and publicly available without restriction or at least OSI-licensed; applicable licenses must be documented, and every project source must be cited.

## Findings

- The app tree has no root `LICENSE` file. The project owners/team have not selected a license, so one has not been added.
- Installed package metadata identifies `react-leaflet@4.2.1` and transitive `@react-leaflet/core@2.1.0` as `Hippocratic-2.1`; the same license is declared in the packages' [v4.2.1 React Leaflet manifest](https://github.com/PaulLeCam/react-leaflet/blob/v4.2.1/packages/react-leaflet/package.json) and [v4.2.1 core manifest](https://github.com/PaulLeCam/react-leaflet/blob/v4.2.1/packages/core/package.json).
- The [SPDX license list](https://spdx.org/licenses/) identifies Hippocratic-2.1 but does not mark it OSI-approved. Package metadata alone does not establish a separate public, unrestricted grant for these packages. Treat this as an unresolved NASA submission compatibility risk until clarified with the event organizer or package licensor.
- These packages provide the current React-to-Leaflet map integration. Replacing them could affect map rendering, layer selection, zoom/scale controls, location picking, field-boundary drawing, markers, and overlays. Do not replace them as a paperwork-only change; require behavior-parity review and regression checks if a migration is selected.
- Other direct runtime packages declare: `geotiff@3.0.5` MIT; `leaflet@1.9.4` BSD-2-Clause; `lucide-react@0.468.0` ISC; `react@18.3.1` MIT; `react-dom@18.3.1` MIT. This is a manifest spot check, not a complete third-party-materials clearance.
- A complete installed-manifest metadata snapshot is saved in [third-party-license-inventory-2026-10-01.json](./third-party-license-inventory-2026-10-01.json), with a human-readable [third-party notice draft](./THIRD_PARTY_NOTICES.md): 211 `package.json` files yielded 141 distinct name/version pairs, with zero missing `license` fields. Declared licenses were MIT (108), ISC (17), Apache-2.0 (4), BSD-3-Clause (3), Hippocratic-2.1 (2), BSD-2-Clause (1), CC-BY-4.0 (1), CC0-1.0 (1), MIT AND ISC (2), MIT AND BSD-3-Clause (1), and MIT AND Zlib (1). `caniuse-lite@1.0.30001812` is the CC-BY-4.0 package; its upstream documentation asks for caniuse.com attribution, which should be included where required.
- The package manager's indexed report still does not complete: `pnpm licenses list --json` stops on missing `@types/leaflet@1.9.22` package index data, and `pnpm licenses list --prod --json` stops on missing `geotiff@3.0.5` package index data. A network-disabled temporary copy also cannot rebuild the package tree because the `geotiff@3.0.5` tarball is absent from the local pnpm store. No public registry traffic was sent. The JSON is a snapshot of installed package declarations, not a license-text review, complete bundled/source/data/assets inventory, or legal clearance.
- Pre-event reuse permission is a separate unresolved question. The team has not selected a Local Event, and local event instructions can differ. See [SPACEAPPS_2026_PREP_CHECKLIST.md](./SPACEAPPS_2026_PREP_CHECKLIST.md).

## Resolve before submission

1. Confirm in writing with the selected Local Lead whether this pre-event code and research may be reused.
2. Ask the event organizer and/or relevant package maintainers how the Hippocratic-2.1 dependencies fit the Participant Terms. If needed, evaluate an OSI-approved map integration while preserving the complete current map workflow.
3. Run a clean `pnpm install --frozen-lockfile` in a fresh copy, then rerun `pnpm licenses list --json` and `pnpm licenses list --prod --json`; save the complete output with the submission materials.
4. Audit and cite package licenses, bundled assets, fonts, icons, map tiles, NASA/partner data, soil data, and other external sources. Include all required license notices.
5. Have the copyright owners choose and document the app's license. Do not assume NASA's default Apache 2.0 wording replaces the team's need to establish submission rights or clears third-party materials.
6. If changing the mapping dependency, run the existing functional checks and add parity checks covering every map interaction before calling it resolved.

## Evidence links

- [NASA Space Apps 2026 Participant Terms](https://www.spaceappschallenge.org/legal/)
- [SPDX license list, current snapshot observed 1 October 2026](https://spdx.org/licenses/)
- [Hippocratic-2.1 SPDX entry](https://spdx.org/licenses/Hippocratic-2.1.html)
- [OSI approved license list](https://opensource.org/licenses)
- [FieldShift deployment and submission release gates](../operations/DEPLOYMENT_CHECKLIST.md)
