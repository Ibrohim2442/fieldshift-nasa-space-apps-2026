# Functional and production-preview validation — 7 October 2026

These checks ran locally on the `codex/internal` branch with Node.js 24.19.0 and the host validation shell's pnpm 11.25.0. `packageManager` and the Docker builder pin pnpm 11.19.0; repeat the host checks with that pinned version before release. The checks verify the current checkout; they do not certify a hosted deployment.

## Results

- `pnpm run build` passed. TypeScript completed and Vite built the production bundle (1,650 modules).
- `pnpm run test:functional` passed. The checks made zero external network calls; the dated machine-readable result is [`results/core-functionality-2026-10-07.json`](results/core-functionality-2026-10-07.json).
- `pnpm run test:load` passed using mocked upstream services; see [`SERVER_LOAD_VALIDATION_2026-10-07.md`](SERVER_LOAD_VALIDATION_2026-10-07.md) and the dated load result.
- `pnpm run test:shutdown` passed its graceful-drain and bounded-deadline cases using mocked upstream traffic. The result is [`results/shutdown-test-2026-10-07.json`](results/shutdown-test-2026-10-07.json).
- `pnpm run preview` on `PORT=4185` served `/healthz`, `/`, all five current JS/CSS assets (including the lazy map module), with HTTP 200. An invalid POWER coordinate returned HTTP 400 without an upstream request.
- One low-volume request through the production route retrieved 365 paired NASA POWER daily values and all 12 historical climatology months for the Tashkent demo pin; see [the dated live smoke check](NASA_POWER_LIVE_SMOKE_2026-10-07.md).
- A limited mobile visual check at 490 × 655 pixels showed a fitting single-column planner, bottom navigation, and reachable top actions; see [responsive validation](RESPONSIVE_VALIDATION_2026-10-07.md).

## Scope limits

This was a local Windows run. The preview check exercised the production Node router and current build output, but no Docker image was produced; see the [container build attempt](CONTAINER_BUILD_ATTEMPT_2026-10-07.md). Hosted TLS, proxy, secret, signal-delivery, and multi-replica checks remain open in the [deployment checklist](../operations/DEPLOYMENT_CHECKLIST.md). The single-viewport visual check does not replace tablet/desktop review, cross-browser keyboard testing, or screen-reader review.
