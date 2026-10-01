# Codex internal workspace

This folder is for Codex and project maintainers working on the private internal branch. It contains workflow context, not application runtime code. Keep it out of `nasa/review` and do not publish secrets, access tokens, private keys, or personal data here.

## Repository navigation

- `src/` contains the React and TypeScript application, client-side data clients, and local rotation screens.
- `server/` contains the same-origin API, NASA data routes, request controls, caching, and production server.
- `scripts/` contains functional, mocked-load, and graceful-shutdown verification.
- `docs/data/` describes NASA products, provenance, attribution, and evidence limits.
- `docs/validation/` records dated test scope and results.
- `docs/governance/` tracks third-party notices, license inventory, and event readiness.
- `docs/BRANCHING.md` is the source of truth for the three-branch promotion flow.

## Local workflow

Use Node.js 22.9 or newer and pnpm 11.19.0. Start the development app with `pnpm run dev`. Before promoting product work, run:

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm run test:functional
pnpm run test:load
pnpm run test:shutdown
```

Load and shutdown tests use local fixtures. Never stress public NASA services with generated test traffic. Keep real configuration in ignored `.env` files and preserve the optional, server-side-only AI credential boundary.

## Keep branch trees separate

1. Do implementation work on `codex/internal`; keep product changes and internal notes in separate commits.
2. Create `review/<slug>` from `nasa/review` and cherry-pick only product and human-facing documentation commits. Do not merge this branch wholesale into the review branch.
3. Open a pull request to `nasa/review` and wait for the full CI suite before merging.
4. Release reviewed content from `nasa/review` to `main` through a release pull request. See `docs/BRANCHING.md` for the full policy.

Generated `node_modules/`, `dist/`, `.pptx-build/`, and scratch `work/` folders are ignored. The internal folder is tracked intentionally; temporary build output is not.
