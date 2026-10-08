# FieldShift

FieldShift is a React and TypeScript prototype for exploring crop rotations with NASA Earth observations and farmer-provided context. It is a planning tool, not a yield forecast or crop prescription.

## Requirements

- Node.js 22.9.0 or newer
- pnpm 11.19.0

## Run locally

```sh
corepack enable
corepack prepare pnpm@11.19.0 --activate
pnpm install --frozen-lockfile
pnpm run dev
```

The Vite development server serves the app and local API routes. For a production build and local preview:

```sh
pnpm run build
pnpm start
```

The production server listens on port `4175` unless `PORT` is set. Copy `.env.example` to `.env` only when local configuration is needed. The AI advisor is optional; keep `OPENAI_API_KEY` on the server and out of `VITE_*` variables.

Netlify build settings and functions are defined in `netlify.toml` and `netlify/functions/`. Configure `main` as the Netlify production branch.

## Checks

```sh
pnpm run build
pnpm run test:functional
pnpm run test:load
pnpm run test:shutdown
```

Test reports are printed as JSON. The load and shutdown checks use local mocked upstreams; they do not load-test public NASA services.

## Data and license

FieldShift uses NASA POWER climate data, NASA HLS observations, NASA GIBS imagery, and other NASA products. Credit the specific product, service version, and access date when presenting results. See the [NASA Earthdata data-use policy](https://www.earthdata.nasa.gov/engage/open-data-services-software/data-use-policy) and [POWER referencing guide](https://power.larc.nasa.gov/docs/referencing/). SoilGrids data are provided by ISRIC under [CC BY 4.0](https://docs.isric.org/globaldata/soilgrids/SoilGrids_faqs_02.html). NASA does not endorse FieldShift.

NASA products vary in scale, coverage, and freshness. Field samples are observations at selected sites, and rotation scores are uncalibrated screening heuristics.

This repository has no project license yet. Confirm ownership, third-party rights, and event rules before redistribution or submission.
