# Branching model

Keep three long-lived branches with distinct audiences. Their working trees may differ by design.

| Branch | Purpose | Keep here |
| --- | --- | --- |
| `main` | Stable release for demonstrations and supported use. | The latest tested release, release notes, and runnable application. Merge only after the release checks pass. |
| `codex/internal` | Codex's implementation workspace. | Active product work plus Codex-only notes and helpers in `codex-internal/`. This branch is not the human review copy. |
| `nasa/review` | Clean project copy for human developers and NASA reviewers. | English project documentation, source, reproducible checks, and review materials. Do not add Codex-only notes, scratch files, or generated build output. |

Temporary branches such as `review/<slug>`, `release/<version>`, or `hotfix/<slug>` are allowed for a focused pull request and should be deleted after merge. They are not additional long-lived project branches.

## Promotion flow

1. Codex does routine implementation work on `codex/internal`. Keep product changes and Codex-only files in separate commits.
2. Create `review/<slug>` from `nasa/review`. Cherry-pick only the product and human-facing documentation commits that belong in the review copy. Do not merge `codex/internal` wholesale; it may contain internal-only files.
3. Open a pull request from `review/<slug>` to `nasa/review`. Review the behavior, sources, limitations, English-language content, and CI results before merging.
4. When the team is ready to release, update the release notes and checklist on a short-lived `release/<version>` branch based on `nasa/review`. Open a pull request to `main`; merge only after CI and release checks pass.
5. For an urgent correction, branch from `main`, open a pull request to `main`, then port the relevant product commit to `codex/internal` and `nasa/review` as needed.

Use pull requests for changes to shared branches. Never force-push or rewrite checkpoint history, and never backdate commits to imply work happened earlier. Create a version tag only on the exact reviewed release commit. A tag alone does not mean a deployment or GitHub Release exists.

## Naming and commit messages

Use lowercase hyphenated slugs such as `review/hls-field-summary`, `release/0.2.0`, or `hotfix/power-timeout`. Write commit subjects in English, start with an imperative verb, and keep each commit focused, for example: `Document HLS field-sample limits`.
