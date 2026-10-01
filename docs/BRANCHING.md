# Branching model

Use a small set of named branches so contributors can find active work and understand which code is stable.

| Branch | Purpose | Typical lifetime |
| --- | --- | --- |
| `main` | Stable, reviewed project state suitable for a tagged release or demonstration. | Long-lived |
| `develop` | Integration branch for completed, reviewed work awaiting the next stable update. | Long-lived |
| `feature/<slug>` | A user-facing feature or bounded product change. | Short-lived |
| `fix/<slug>` | A defect correction that is not an emergency production patch. | Short-lived |
| `docs/<slug>` | Documentation, research notes, or presentation updates. | Short-lived |
| `research/<slug>` | A time-bounded investigation with recorded sources and a clear outcome. | Short-lived |
| `release/<version>` | Final verification and release notes for a planned version. | Short-lived |
| `hotfix/<slug>` | An urgent correction based on `main`; merge the correction back into `develop`. | Short-lived |

## Flow

1. Start ordinary work from the latest `develop` and create a descriptive short-lived branch.
2. Open a pull request to `develop`. Review the behavior, evidence, English-language content, tests, and data limitations.
3. Merge reviewed work into `develop` only after continuous integration passes.
4. Prepare a `release/<version>` branch when the team is ready to freeze scope. Update release notes and run the complete verification set.
5. Merge the release into `main`, tag the exact commit, and merge the release back into `develop`.
6. For a hotfix, branch from `main`, review and test it, then merge it into both `main` and `develop`.

Use pull requests for integration. Do not force-push shared branches, rewrite checkpoint history, or invent dates to make the commit history appear older. A tag identifies an actual reviewed code state; it does not claim that a GitHub Release or deployment exists.

## Naming and commit messages

Use lowercase hyphenated slugs such as `feature/hls-field-summary`, `fix/power-timeout`, `docs/data-provenance`, or `research/hls-catalog-coverage`. Write commit subjects in English, start with an imperative verb, and keep each commit focused, for example: `Document HLS field-sample limits`.
