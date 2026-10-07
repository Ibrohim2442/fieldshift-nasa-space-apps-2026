# FieldShift

**NASA Space Apps Challenge 2026 · “Field Shift: Adapting Farms with NASA Data”**

FieldShift is a React and TypeScript decision-support prototype that brings NASA Earth observations, local field context, crop characteristics, and farmer priorities into one workflow for exploring crop-rotation strategies.

**Live demo:** [Open FieldShift](https://fieldshift-nasa-space-apps-2026.netlify.app/). See the [validation index](docs/validation/README.md) for deployment status, dated checks, and their limits.

It is a planning and evidence tool, not a yield forecast, crop prescription, or substitute for local agronomic advice. Its candidate rotations draw on studies from Karshi, Tashkent Region, and Khorezm, Uzbekistan. Outside those study settings, treat rankings as comparative examples until local research and expert review are available.

## What the prototype includes

- A field profile for coordinates, soil texture, salinity context, water access, farming system, previous crop, and planning priorities.
- NASA POWER daily and monthly climate context, with coverage and data-quality checks. A reference evapotranspiration estimate is shown only when its required inputs meet the documented coverage threshold.
- Optional SoilGrids neighborhood context that does not replace farmer-provided soil information or laboratory results.
- Dated NASA HLS point and field-sample NDVI/NDMI observations, with valid-pixel counts and missing-data status.
- NASA GIBS imagery and additional regional map layers, each described at its own scale and role.
- Transparent, rule-based rotation screens, station-CSV comparison, an offline evidence brief, and GeoJSON export.
- An optional server-side AI advisor. The local evidence brief works without an AI key.

Field boundaries are processed in the browser. For an HLS sample, only selected sample coordinates are sent to the same-origin server and then to NASA. Review the data and model limitations before interpreting any result.

## Start locally

Requirements: Node.js 22.9 or newer and pnpm 11.19.0.

```sh
corepack enable
corepack prepare pnpm@11.19.0 --activate
pnpm install --frozen-lockfile
pnpm run dev
```

The Vite development server serves the application and local API handlers. To run the production server locally:

```sh
pnpm run build
pnpm start
```

The production server listens on port `4175` by default and honors the `PORT` environment variable. Copy `.env.example` to `.env` only when local configuration is needed. Keep real credentials out of source control; the AI advisor is optional.

## Verification

```sh
pnpm run build
pnpm run test:functional
pnpm run test:load
pnpm run test:shutdown
```

The load and shutdown suites use controlled local fixtures; they do not stress public NASA services. Read the dated records in [`docs/validation`](docs/validation/) for the tested scope and limitations.

## Repository map

```text
src/                 React application, features, styling, and client-side data logic
server/              Same-origin API routes, caching, concurrency limits, and shutdown handling
scripts/             Functional, load, and shutdown checks
docs/data/            NASA product notes, methods, attribution, and evidence review
docs/operations/      Deployment and operating guidance
docs/presentation/    English demo guide, judge brief, and pitch deck
docs/validation/      Dated validation records and machine-readable results
docs/governance/      Event preparation and licensing notes
.github/              Continuous integration and pull-request guidance
```

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`CONTRIBUTING.md`](CONTRIBUTING.md), and [`docs/BRANCHING.md`](docs/BRANCHING.md) before changing the project.

Human developers and NASA reviewers can start with the [review guide](docs/review/README.md), which maps the main components, evidence, validation records, and open review gates.

## NASA evidence and limitations

The [`NASA data roadmap`](docs/data/NASA_DATA_ROADMAP.md), [`data attribution`](docs/data/NASA_DATA_ATTRIBUTION.md), and [`rotation evidence audit`](docs/data/ROTATION_EVIDENCE_AUDIT.md) describe products, sources, spatial and temporal scales, quality checks, and claim boundaries. [`The judge brief`](docs/presentation/JUDGE_BRIEF.md) and [`demo guide`](docs/presentation/DEMO_GUIDE.md) provide English presentation materials.

NASA POWER and satellite products have different grids, dates, and quality controls. A map color is not a field measurement. HLS samples are observations at selected sites, not a complete field survey. The rotation scores are uncalibrated screening heuristics; they do not quantify yield, profit, soil-health change, or water savings.

## Team and release status

This repository is a pre-event research and presentation prototype. Confirm the selected Local Event’s rules and code-reuse eligibility with its Local Lead before reusing pre-event solution code during the challenge. See [`the 2026 preparation checklist`](docs/governance/SPACEAPPS_2026_PREP_CHECKLIST.md).

The repository is private while project ownership, third-party license clearance, and the project license are reviewed. No project license is declared yet. See [`third-party notices`](docs/governance/THIRD_PARTY_NOTICES.md), the [`latest NASA submission license recheck`](docs/governance/NASA_SUBMISSION_LICENSE_RECHECK_2026-10-07.md), and [native Leaflet map validation](docs/validation/NATIVE_LEAFLET_MAP_VALIDATION_2026-10-07.md). Do not redistribute the code as an open-source project until a license is selected and reviewed.

## Checkpoint history

The Git history retains the recovered checkpoint commits and tags. [`CHECKPOINT-HISTORY.csv`](CHECKPOINT-HISTORY.csv) records source archive dates and checksums. Those historical checkpoints preserve the state that existed at the time. The current project tree and all maintained project materials use English.
