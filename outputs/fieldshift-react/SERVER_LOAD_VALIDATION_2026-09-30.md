# Server capacity and mocked load validation — 30 September 2026

## Changes

- Added one process-wide bounded upstream fetch gate shared by NASA and advisor server routes: default 32 active fetches and 2,048 queued fetches. Set `FIELDSHIFT_UPSTREAM_CONCURRENCY` and `FIELDSHIFT_UPSTREAM_QUEUE_LIMIT` to tune the process-level limits; the implementation caps configuration at 128 active and 20,000 queued requests.
- Work that cannot enter the bounded queue is rejected with HTTP 503 and `Retry-After: 2`; aborted waiting work is removed from the queue.
- Added same-key upstream request coalescing to NASA POWER monthly history. Cached responses bypass the upstream per-IP limit, and simultaneous cold reads of one location share a single upstream response.
- Rate-limit state now has a strict per-endpoint key cap and periodic expiry cleanup; cached POWER and SoilGrids reads do not consume the uncached-request budget.
- Forwarded client addresses are ignored by default. An optional trusted-proxy hop count is available for firewalled deployments, with IPv4/IPv6 validation.
- Configured Node's request/header/keep-alive timeouts and maximum header count for the deployment server.

## Automated checks

`pnpm test:load` ran with all external calls replaced by a local synthetic `fetch` response. No NASA or OpenAI requests were made.

- 1,000 simultaneous unique NASA POWER history reads: 1,000 × HTTP 200, peak mock upstream concurrency 32, 488 ms in this local run.
- 1,000 simultaneous cold reads of the same coordinate: 1,000 × HTTP 200, exactly one mock upstream call.
- 1,000 simultaneous warm-cache reads from one client key: 1,000 × HTTP 200, zero additional upstream calls.
- 10,000 synthetic distinct rate-limit keys: retained state remained at the configured test cap of 256.
- Isolated saturation test (2 active + 3 queued): peak concurrency stayed at 2; 15 further calls rejected; aborted queued work was removed; backpressure helper produced HTTP 503 and `Retry-After: 2`.
- `node --check` passed for every `server/*.mjs` module.
- TypeScript project build passed.
- Vite 6.4.3 production build passed (1,647 modules); map remains a deferred dynamic chunk.
- Core behavior and API input/method checks are recorded in `FUNCTIONAL_VALIDATION_2026-09-30.md`.

## Operational scope

This is an in-process mocked stress test, not a real NASA availability check, a browser memory profile, or a production multi-replica load test. The concurrency and request-window limits are per Node process. A multi-replica deployment must also set platform-level rate limits and upstream budgets; do not load-test NASA itself. A reverse proxy must preserve client identity only through a trusted configuration, because the app intentionally does not trust arbitrary forwarded-IP headers.
