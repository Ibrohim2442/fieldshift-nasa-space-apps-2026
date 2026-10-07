# Human and NASA reviewer guide

This guide is an orientation to the FieldShift source tree and the evidence behind the prototype. It is not an agronomic recommendation or a claim that all submission and release gates are complete.

## Start here

1. Read the [project overview](../../README.md) for the intended use, setup commands, available workflows, and main limitations.
2. Read the [architecture guide](../ARCHITECTURE.md) for the client/server boundary, request flow, and reliability invariants.
3. Use the component map below to follow a feature from the interface to its data provider and tests.
4. Review the [NASA data roadmap](../data/NASA_DATA_ROADMAP.md), [attribution notes](../data/NASA_DATA_ATTRIBUTION.md), and [rotation evidence audit](../data/ROTATION_EVIDENCE_AUDIT.md) before interpreting map layers or crop-rotation scores.
5. Use the [validation index](../validation/README.md) to find the latest deployment, functional, NASA-data, responsive, and container evidence. Each report is date-specific and states what it did not verify.

## Repository map

| Path | What belongs there |
| --- | --- |
| `src/` | React interface, field workflow, map and evidence cards, client-side NASA data clients, and rotation screening logic. |
| `src/lib/` | Reusable data parsing, coordinate handling, NASA service clients, field sampling, and local calculations. |
| `server/` | Same-origin API routes, upstream request limits, response handling, production static serving, and graceful shutdown. |
| `scripts/` | Functional checks, mocked load checks, and shutdown verification. |
| `docs/data/` | Product provenance, scale, units, attribution, method notes, and evidence boundaries. |
| `docs/operations/` | Deployment and operations checklists. |
| `docs/presentation/` | The English demo guide, judge brief, and pitch deck. |
| `docs/validation/` | Dated validation records and machine-readable results. |
| `docs/governance/` | Third-party notices, license inventory, and event preparation notes. |
| `docs/review/` | Human reviewer orientation and navigation. |
| `.github/` | Pull request template and continuous integration workflow. |

## How the application works

The browser collects the field location, farmer-supplied soil and water context, prior crop, and planning priorities. Local TypeScript modules calculate transparent rotation screens and build local exports. Same-origin Node.js routes obtain selected NASA and other documented data. The server applies deadlines, bounded upstream concurrency, and caching rules; the browser retains the full field boundary. For HLS field samples, selected sample coordinates are sent to the server rather than the full boundary geometry.

The [architecture guide](../ARCHITECTURE.md) lists key modules and details the request flow. The [demo guide](../presentation/DEMO_GUIDE.md) provides a reviewer-facing walkthrough.

## Run and verify

Use the Node.js and pnpm versions and commands in the [project README](../../README.md). CI runs the production build, functional checks, mocked load checks, and graceful-shutdown checks. The load tests use controlled local fixtures; they do not send stress traffic to NASA services.

Start with the [validation index](../validation/README.md), then read the records relevant to the question:

- [Latest functional and production-preview validation](../validation/FUNCTIONAL_VALIDATION_2026-10-07.md)
- [Latest mocked server-load validation](../validation/SERVER_LOAD_VALIDATION_2026-10-07.md)
- [Latest single-location NASA POWER live smoke check](../validation/NASA_POWER_LIVE_SMOKE_2026-10-07.md)
- [Latest limited mobile responsive visual check](../validation/RESPONSIVE_VALIDATION_2026-10-07.md)
- [Latest container build attempt and open verification gates](../validation/CONTAINER_BUILD_ATTEMPT_2026-10-07.md)
- [End-to-end local and Netlify parity](../validation/END_TO_END_DEPLOY_PARITY_2026-10-07.md)
- [Historical NASA service smoke check](../validation/NASA_LIVE_SMOKE_2026-10-01.md)
- [Historical container deployment preparation](../validation/CONTAINER_DEPLOYMENT_2026-10-01.md)

## Interpret results carefully

- NASA POWER, HLS, SoilGrids, NEX, and imagery layers differ in resolution, coverage, date, and quality controls. A map color is not a field measurement.
- HLS point and selected-site samples are observations at those locations, not a complete survey of the field.
- Rotation scores are uncalibrated screening heuristics based on documented Uzbekistan study settings. They do not quantify yield, profit, soil-health change, or water savings and are not crop prescriptions.
- Missing, stale, invalid, or failed observations must remain visible as such; they must not be treated as zero.
- The optional AI advisor is not required for the local evidence brief and must not be treated as the source of measured data.

## Open gates before submission or redistribution

- The [latest NASA license recheck](../governance/NASA_SUBMISSION_LICENSE_RECHECK_2026-10-07.md) records the resolved React-Leaflet dependency concern and the remaining project-license, full-materials inventory, and pre-event reuse gates. The repository has no project license yet; do not assume the source is cleared for redistribution.
- The [7 October native Leaflet map report](../validation/NATIVE_LEAFLET_MAP_VALIDATION_2026-10-07.md) records the adapter migration and behavior checks. The current [package metadata inventory](../governance/third-party-license-inventory-2026-10-07.json) does not replace license-text or asset provenance review.
- The container record says a Docker image build has not been run on the development workstation because Docker is unavailable. Complete the documented image and target-platform checks before claiming container deployment verification.
- Confirm the selected Local Event's rules and reuse eligibility with its Local Lead. See the [2026 preparation checklist](../governance/SPACEAPPS_2026_PREP_CHECKLIST.md).
- Consult [third-party notices](../governance/THIRD_PARTY_NOTICES.md) and [deployment checklist](../operations/DEPLOYMENT_CHECKLIST.md) for additional release gates.
