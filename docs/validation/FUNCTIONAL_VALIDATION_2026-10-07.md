# Functional and production-preview validation — 7 October 2026

These checks ran locally on `review/validation-2026-10-07` with Node.js 24.19.0 and the pinned pnpm 11.19.0. The checks verify the current checkout; they do not certify a hosted deployment.

## Results

- The latest `pnpm run build` passed. TypeScript completed and Vite built the production bundle (1,609 modules).
- The latest `pnpm run test:functional` passed 18 application checks and 10 Netlify function adapter checks with zero external network calls; the dated machine-readable result is [`results/core-functionality-2026-10-07.json`](results/core-functionality-2026-10-07.json).
- The Netlify adapter maps all seven API endpoints plus `/healthz`, returns the expected health and validation statuses, applies security headers, and rejects an oversized request body with HTTP 413. The checks run locally and do not verify Netlify's hosted runtime.
- The production Netlify site subsequently passed its dated HTTPS smoke checks for the app shell, assets, health route, and all seven API route guards. NASA POWER history, HLS point history, NEX context, and the Leaflet map rendered from the production origin; details are in [`NETLIFY_DEPLOYMENT_2026-10-07.md`](NETLIFY_DEPLOYMENT_2026-10-07.md).
- `pnpm run test:load` passed using mocked upstream services; the 1,000-request measurements were refreshed. See [`SERVER_LOAD_VALIDATION_2026-10-07.md`](SERVER_LOAD_VALIDATION_2026-10-07.md) and the dated load result.
- `pnpm run test:shutdown` passed its graceful-drain and bounded-deadline cases using mocked upstream traffic. The result is [`results/shutdown-test-2026-10-07.json`](results/shutdown-test-2026-10-07.json).
- `pnpm run preview` on `PORT=4185` served `/healthz`, `/`, all five current JS/CSS assets (including the lazy map module), with HTTP 200. An invalid POWER coordinate returned HTTP 400 without an upstream request.
- One low-volume request through the production route retrieved 365 paired NASA POWER daily values and all 12 historical climatology months for the Tashkent demo pin; see [the dated live smoke check](NASA_POWER_LIVE_SMOKE_2026-10-07.md).
- Responsive checks at 320 × 655, 490 × 655, 768 × 655, 1,024 × 655, and 1,265 × 714 pixels covered the narrow mobile, tablet, compact desktop, and desktop layouts. The mobile Climate and Satellite controls scrolled to their sections and synchronized the selected item; see [responsive validation](RESPONSIVE_VALIDATION_2026-10-07.md).

## Build follow-up — 7 October

A prior local build attempt stopped with a V8 Zone Allocation failure. The latest build then passed using the repository-pinned Node.js and pnpm versions, superseding that transient failure. All five generated JavaScript/CSS assets matched the current Netlify production deployment by SHA-256; see [the current parity check](END_TO_END_DEPLOY_PARITY_2026-10-07.md).

## Scope limits

The build, unit-level adapter checks, mock load tests, and shutdown tests ran locally on Windows. The separate Netlify production smoke passed, but it was not a load test and does not verify multi-instance capacity or provider quotas. No Docker image was produced; see the [container build attempt](CONTAINER_BUILD_ATTEMPT_2026-10-07.md). The viewport checks cover one browser engine; cross-browser keyboard testing, screen-reader review, and physical-device safe-area validation remain open.
