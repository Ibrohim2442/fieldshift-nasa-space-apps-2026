# Contributing to FieldShift

Thank you for helping improve FieldShift. Keep changes reviewable, preserve existing user-visible behavior unless the change explicitly requires otherwise, and document limitations alongside new data or scoring behavior.

## Project language

English is the single language for the maintained repository. Write all tracked documentation, interface text, comments, identifiers, examples, test messages, commit subjects, and presentation content in English. Use clear, consistent English filenames. Keep proper names, cited source titles, units, and scientific terminology accurate.

## Before changing data or scoring

- Identify the NASA or other authoritative source, product, version, endpoint, and retrieval date.
- Record the measurement or model variable, units, spatial resolution, time step, date window, and quality flags.
- Preserve the difference between observations, model output, map imagery, user input, and derived estimates.
- Define how missing, invalid, stale, or partial data appear in the interface and exported files.
- State the local-validation and claim boundaries. NASA climate context does not establish crop suitability.
- Add or update focused functional coverage for behavior changes. Do not use public NASA services as load-test targets.

## Local workflow

Use Node.js 22.9 or newer and pnpm 11.19.0. Install from the checked-in lockfile:

```sh
corepack enable
corepack prepare pnpm@11.19.0 --activate
pnpm install --frozen-lockfile
```

Before opening a pull request, run:

```sh
pnpm run build
pnpm run test:functional
pnpm run test:load
pnpm run test:shutdown
```

Include the commands you ran and their results in the pull request. Explain any external-service limitation and never include API keys, credentials, private farm data, or unapproved field boundaries.

## Pull requests

- Codex performs implementation work on `codex/internal` and keeps internal-only files in `codex-internal/`.
- For a human-facing change, create `review/<slug>` from `nasa/review` and cherry-pick only product and public-documentation commits. Do not merge `codex/internal` wholesale.
- For a stable release, create `release/<version>` from `nasa/review` and open a pull request to `main` after verification.
- Follow [`docs/BRANCHING.md`](docs/BRANCHING.md) for branch roles and promotion rules.
- Keep a pull request focused and describe the user-visible change and affected data flows.
- Update the relevant documentation and dated validation evidence when claims or behavior change.
- Confirm that all maintained project content is in English and that no stale bilingual text or filename remains.
- Describe screenshots and responsive checks for visual changes.
- Identify known limitations and any license or data-attribution implications.

The project license has not yet been selected. Until it is, do not add a license statement or imply that the repository is cleared for redistribution.
