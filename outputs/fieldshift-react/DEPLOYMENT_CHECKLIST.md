# FieldShift deployment checklist

This is a pre-deployment checklist, not a claim that the current local build is deployed or production-certified.

## Build and runtime

- [ ] Provision Node.js 22.9+ and a supported pnpm runtime.
- [ ] Run `pnpm install --frozen-lockfile`, `pnpm build`, and the core/load validation scripts recorded in `FUNCTIONAL_VALIDATION_2026-09-30.md` and `SERVER_LOAD_VALIDATION_2026-09-30.md`.
- [ ] Start with the host-provided `PORT`; verify the process binds successfully and `GET /healthz` returns `200`.
- [ ] Confirm `/` revalidates HTML and fingerprinted `/assets/*` files receive immutable caching.

## Secrets and network edge

- [ ] Store `OPENAI_API_KEY` only as a host-side secret; set `OPENAI_MODEL` only if a supported model is selected.
- [ ] Enforce HTTPS at the hosting layer. Add HSTS only after HTTPS is active and redirects are correct.
- [ ] Configure edge request/body limits, compression, global and per-client rates, health checks, and alerts for 429, 503, 504, latency, and process memory.
- [ ] Keep the origin inaccessible directly if `FIELDSHIFT_TRUSTED_PROXY_HOPS` is enabled. Make the proxy overwrite or safely append `X-Forwarded-For`, and set the exact trusted hop count. Leave it at `0` otherwise.

## Capacity and NASA data

- [ ] Choose `FIELDSHIFT_UPSTREAM_CONCURRENCY` and `FIELDSHIFT_UPSTREAM_QUEUE_LIMIT` after provider quota and staging tests; defaults (32 active, 2,048 queued per process) apply separately to every replica.
- [ ] Add a platform-wide upstream request budget for multi-replica deployments; the in-process queue and rate-limit maps are not distributed.
- [ ] Check current NASA and ISRIC endpoint policy, availability, and required attribution before launch. Several browser-side services are called directly by clients and are outside the Node upstream gate.
- [ ] Do not stress-test public NASA APIs. Use the mocked harness for load and small, controlled live smoke checks only.
- [ ] Exercise all main demo paths: planner inputs and priorities, NASA POWER daily/history, soil context, HLS point/field sample, NASA GIBS layers, NEX scenario context, NISAR/ECOSTRESS archive metadata, exports, and advisor (if enabled). Confirm unavailable/partial/stale states remain visibly distinct.

## Release gate

- [ ] Run tests against the selected staging platform and multiple replicas if used.
- [ ] Confirm secrets, CORS/origin behavior, reverse-proxy client identity, rate limits, logs, and rollback procedure.
- [ ] Save and independently verify a portable checkpoint of the final release candidate before publishing.
