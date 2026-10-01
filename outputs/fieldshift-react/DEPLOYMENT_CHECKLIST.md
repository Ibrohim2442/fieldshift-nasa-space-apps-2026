# FieldShift deployment checklist

This is a pre-deployment checklist, not a claim that the current local build is deployed or production-certified.

## Build and runtime

- [ ] Provision Node.js 22.9+ and a supported pnpm runtime.
- [ ] Run `pnpm install --frozen-lockfile` in a clean deployment environment.
- [x] `pnpm build`, `pnpm test:functional`, `pnpm test:load`, and `node --check` for every `server/*.mjs` passed locally; see `FUNCTIONAL_VALIDATION_2026-10-01.md` and `SERVER_LOAD_VALIDATION_2026-10-01.md`.
- [x] Static HTTP policy checks confirm health GET/HEAD, HTML revalidation, fingerprinted asset caching, SPA routing, and path protections. Verify these again on the chosen host.
- [x] The local production server on port 4177 returned HTTP 200 for `/healthz` and `/` and served the latest built asset names.
- [ ] Start on the host-provided `PORT`; verify the deployed process binds and `GET /healthz` returns `200`.

## Secrets and network edge

- [ ] Store `OPENAI_API_KEY` only as a host-side secret; set `OPENAI_MODEL` only if a supported model is selected.
- [ ] Enforce HTTPS at the hosting layer. Add HSTS only after HTTPS is active and redirects are correct.
- [ ] Configure edge request/body limits, compression, global and per-client rates, health checks, and alerts for 429, 503, 504, latency, and process memory.
- [ ] Keep the origin inaccessible directly if `FIELDSHIFT_TRUSTED_PROXY_HOPS` is enabled. Make the proxy overwrite or safely append `X-Forwarded-For`, and set the exact trusted hop count. Leave it at `0` otherwise.

## Capacity and NASA data

- [x] Mocked overload confirms 32 active upstream bodies maximum, bounded queue behavior, 503 plus `Retry-After: 2`, queue cancellation cleanup, streaming-body permit retention, and rejection of oversized response bodies.
- [x] Controlled low-volume live smoke through local production routes returned valid responses from NASA POWER history, SoilGrids WCS, HLS point, HLS field, and NEX; see `NASA_LIVE_SMOKE_2026-10-01.md`. No load was sent to these public services.
- [ ] Choose `FIELDSHIFT_UPSTREAM_CONCURRENCY` and `FIELDSHIFT_UPSTREAM_QUEUE_LIMIT` after provider quota and staging tests; defaults (32 active, 2,048 queued per process) apply separately to every replica.
- [ ] Tune `FIELDSHIFT_UPSTREAM_MAX_RESPONSE_BYTES` for provider payloads and host memory; default is 2,000,000 bytes per response, max 16,000,000. Body bytes are bounded while each of the configured concurrent permits is held.
- [ ] Add a platform-wide upstream request budget for multi-replica deployments; the in-process queue and rate-limit maps are not distributed.
- [ ] Check current NASA and ISRIC endpoint policy, availability, and required attribution before launch. Several browser-side services are called directly by clients and are outside the Node upstream gate.
- [ ] Do not stress-test public NASA APIs. Use the mocked harness for load and small, controlled live smoke checks only.
- [ ] Finish remaining browser-facing demo checks: POWER daily inputs, NASA GIBS map/timeline layers, NISAR and ECOSTRESS metadata, regional event context, GeoJSON/brief exports, and advisor behavior if enabled. Confirm unavailable/partial/stale states remain visibly distinct; point/field HLS smoke data remains archive context, not a current crop report.

## Release gate

- [ ] Run tests against the selected staging platform and multiple replicas if used.
- [ ] Confirm secrets, CORS/origin behavior, reverse-proxy client identity, rate limits, logs, and rollback procedure.
- [ ] Save and independently verify a portable checkpoint of the final release candidate before publishing.
