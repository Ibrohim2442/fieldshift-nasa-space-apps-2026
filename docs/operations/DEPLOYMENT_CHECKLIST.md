# FieldShift deployment checklist

This is a pre-deployment checklist, not a claim that the current local build is deployed or production-certified.

## Build and runtime

- [x] The 7 October host validation shell resolved Node.js 24.19.0 and pnpm 11.25.0. `packageManager` and the Docker builder pin pnpm 11.19.0; rerun with the pinned manager before release. The Node.js engine minimum remains 22.9.
- [x] `pnpm audit --prod` completed against the npm advisory registry on 7 October 2026 and reported no known vulnerabilities in the locked production dependency graph; repeat before release.
- [x] `pnpm install --frozen-lockfile --offline` passed in an isolated clean source copy; repeat installation in the selected deployment image.
- [x] Production-only frozen lockfile installation passed in an isolated runtime copy; Node production server served `/healthz`, the app, and current JS/CSS with HTTP 200, and its NEX input guard returned 400 without NASA traffic. This validates the files/dependency shape used by the runtime image, not a Docker build.
- [x] Functional regression checks assert the multi-stage container, production dependency install, non-root runtime, `/healthz` healthcheck, API entrypoint, and `.dockerignore` secret boundary. The Node healthcheck probe also succeeded against the local production process.
- [x] On 7 October 2026, `pnpm run build`, `pnpm run test:functional`, `pnpm run test:load`, and `pnpm run test:shutdown` passed locally; see [`FUNCTIONAL_VALIDATION_2026-10-07.md`](../validation/FUNCTIONAL_VALIDATION_2026-10-07.md) and [`SERVER_LOAD_VALIDATION_2026-10-07.md`](../validation/SERVER_LOAD_VALIDATION_2026-10-07.md).
- [x] On 7 October, the actual production router served 1,000 same-key history requests with HTTP 200 and one coalesced mocked upstream read; 1,000 same-key climate requests also returned HTTP 200 and shared two reads. See [`SERVER_LOAD_VALIDATION_2026-10-07.md`](../validation/SERVER_LOAD_VALIDATION_2026-10-07.md).
- [x] The latest 7 October mocked run sent 1,000 same-key current-climate requests (all 200; two mocked POWER reads), then 1,000 unique coordinates through an isolated production child (all 200 in 3,946 ms; 2,000 mocked POWER reads, capped at five active provider requests). The child peaked at 221.1 MiB RSS / 72.6 MiB V8 heap. These are local process measurements, not a whole-container budget or hosting capacity guarantee; see [`SERVER_LOAD_VALIDATION_2026-10-07.md`](../validation/SERVER_LOAD_VALIDATION_2026-10-07.md).
- [x] On 7 October, the production entrypoint handled a simulated `SIGTERM` while one mocked request was in progress: it rejected new connections, finished the accepted request, and exited cleanly. A second case enforced a short shutdown deadline and exited with failure status. See [`shutdown-test-2026-10-07.json`](../validation/results/shutdown-test-2026-10-07.json).
- [x] On 7 October, the latest 1,000-request real-router batch with unique coordinates from one client returned 29 HTTP 200 and 971 HTTP 429 in 122 ms; rejected requests caused no upstream calls. The isolated production child, configured to trust one synthetic proxy hop, served 1,000 unique coordinates in 3,946 ms with HTTP 200 and peak POWER concurrency five. This does not validate a real proxy or edge policy; see the dated load report.
- [x] Static HTTP policy checks confirm health GET/HEAD, HTML revalidation, fingerprinted asset caching, SPA routing, and path protections. Verify these again on the chosen host.
- [x] Markdown brief and GeoJSON file downloads use a shared browser helper; mocked browser tests verify their content types, filenames, attached links, and delayed object-URL cleanup.
- [x] On 7 October, the production preview on port 4185 returned HTTP 200 for `/healthz`, `/`, all five current JS/CSS assets including the lazy map module; invalid POWER coordinates returned HTTP 400 before any provider access. This local preview does not verify Docker or hosted networking.
- [x] On 7 October, one valid request through the local production POWER route returned 365 paired daily precipitation/temperature values and all 12 declared climatology months for the Tashkent demo pin; see [`NASA_POWER_LIVE_SMOKE_2026-10-07.md`](../validation/NASA_POWER_LIVE_SMOKE_2026-10-07.md). This is a single-location availability check, not a deployment-origin or broad provider certification.
- [x] `pnpm preview` now starts the production Node router, not the static-only Vite preview. A live local run on PORT 4181 served the app, `/healthz`, and advisor status with 200; invalid POWER/HLS inputs returned 400 without external calls.
- [x] GitHub Actions run [#19](https://github.com/Ibrohim2442/fieldshift-nasa-space-apps-2026/actions/runs/37609108407) built and smoke-tested the multi-stage image on `ubuntu-latest`: the image healthcheck reached `healthy`, `/healthz` and `/` returned HTTP 200, an invalid POWER coordinate returned HTTP 400, the container process ran as `node`, and `docker stop --time 35` ended with exit code 0. CI shortened the healthcheck interval and start period for the smoke test. This does not validate the selected hosting platform or production network configuration.
- [ ] Start on the host-provided `PORT`; verify the deployed process binds and `GET /healthz` returns `200`.
- [ ] Set the host's termination allowance above `FIELDSHIFT_SHUTDOWN_GRACE_MS` (default 25 seconds); check real `SIGTERM` delivery and draining in the deployment environment.
- [ ] Verify healthcheck timing, valid provider-backed API routes, TLS, proxy, secrets, and shutdown behavior on the selected deployment host. The local Windows Docker build attempt and hosted CI evidence are recorded in [`CONTAINER_BUILD_ATTEMPT_2026-10-07.md`](../validation/CONTAINER_BUILD_ATTEMPT_2026-10-07.md); CI is not a substitute for staging validation.

## Netlify production deployment

- [x] `netlify.toml` pins the build command to `pnpm build`, publishes `dist`, and configures `netlify/functions` outside the public output directory. `.node-version` pins Node.js 24.19.0; `packageManager` pins pnpm 11.19.0 for Netlify Corepack. Netlify documents both version files and `packageManager` as build selectors: [Node.js and pnpm build dependencies](https://docs.netlify.com/build/configure-builds/manage-dependencies/).
- [x] The Netlify Fetch API function maps the seven app API routes and `/healthz` to existing Node handlers. Its local regression suite checks route mapping, health GET/HEAD, security headers, input guards, method errors, 404s, a 12 KB request-body ceiling, and zero external calls. Local checks do not validate the hosted runtime.
- [x] Connected `Ibrohim2442/fieldshift-nasa-space-apps-2026` to Netlify and selected `codex/internal` as the production branch. The first production deploy succeeded from commit `9491c23`; pushes to this branch trigger production builds.
- [x] The public production URL is [`https://fieldshift-nasa-space-apps-2026.netlify.app`](https://fieldshift-nasa-space-apps-2026.netlify.app). On 7 October, the site and JS/CSS assets returned HTTP 200, `/healthz` GET/HEAD returned HTTP 200, and low-volume invalid-input probes on all seven API routes returned their expected 400 guards. The deploy is recorded in [`NETLIFY_DEPLOYMENT_2026-10-07.md`](../validation/NETLIFY_DEPLOYMENT_2026-10-07.md).
- [x] On 7 October, a local-to-production comparison confirmed identical deployed JavaScript/CSS assets and matching low-volume POWER, SoilGrids, HLS point/field, NEX, archive-context, and offline-brief flows at the Tashkent demo point. See [`LOCAL_PRODUCTION_PARITY_2026-10-07.md`](../validation/LOCAL_PRODUCTION_PARITY_2026-10-07.md) for results and the limits of this check.
- [x] HTTPS requests from the deployed origin reached NASA POWER, HLS point-index, and NEX data workflows in the live dashboard. The NASA satellite map rendered; stale HLS pixels were labeled as archive context. `/api/advisor` reports unavailable without a key, and the offline brief remains usable. No API keys are committed or configured.
- [ ] Review Netlify function usage, timeout/error rates, upstream quotas, and multi-instance behavior before high traffic. Local mock load tests do not establish hosting capacity; Netlify instances have independent in-memory cache, queue, and rate-limit state. Netlify documents a 60-second synchronous execution limit and 1,024 MB default memory: [function limits](https://docs.netlify.com/build/functions/configuration/).
- [ ] Treat the local server's concurrency/rate-limit tests as single-process evidence only. Netlify Functions have a documented 60-second synchronous execution limit and default 1,024 MB memory; each serverless instance has its own in-process cache, queue, and rate-limit state. Observe real concurrency and provider quotas before a public event: [function limits](https://docs.netlify.com/build/functions/configuration/).

## Secrets and network edge

- [x] No `OPENAI_API_KEY` is configured. The local evidence brief stays available; the optional AI advisor is correctly reported as unavailable. If it is enabled later, store its key as a Netlify runtime secret and select a supported model.
- [x] The optional default model, `gpt-6-luna`, is documented for the Responses API and structured outputs. API-key access and real advisor behavior remain a staging check: [official model documentation](https://developers.openai.com/api/docs/models/gpt-6-luna).
- [ ] Enforce HTTPS at the hosting layer. Add HSTS only after HTTPS is active and redirects are correct.
- [ ] Configure edge request/body limits, compression, global and per-client rates, health checks, and alerts for 429, 503, 504, latency, and process memory.
- [ ] Keep the origin inaccessible directly if `FIELDSHIFT_TRUSTED_PROXY_HOPS` is enabled. Make the proxy overwrite or safely append `X-Forwarded-For`, and set the exact trusted hop count. Leave it at `0` otherwise.

## Capacity and NASA data

- [x] Mocked overload confirms 32 active upstream bodies maximum, bounded queue behavior, 503 plus `Retry-After: 2`, queue cancellation cleanup, streaming-body permit retention, and rejection of oversized response bodies.
- [x] Recent NASA POWER Daily + Climatology uses a separate default cap of five active provider requests, six-hour coalesced cache, and a 100-entry/16 MiB compressed-cache bound. The 1,000-coordinate mocked climate batch peaked at five active POWER calls; same-key cold reads share one daily and one normal request.
- [x] Controlled low-volume live smoke through local production routes returned valid responses from NASA POWER history, SoilGrids WCS, HLS point, HLS field, and NEX; see `NASA_LIVE_SMOKE_2026-10-01.md`. No load was sent to these public services.
- [ ] Choose `FIELDSHIFT_UPSTREAM_CONCURRENCY` and `FIELDSHIFT_UPSTREAM_QUEUE_LIMIT` after provider quota and staging tests; defaults (32 active, 2,048 queued per process) apply separately to every replica.
- [ ] Tune `FIELDSHIFT_UPSTREAM_MAX_RESPONSE_BYTES` for provider payloads and host memory; default is 2,000,000 bytes per response, max 16,000,000. Body bytes are bounded while each of the configured concurrent permits is held.
- [ ] Add a platform-wide upstream request budget for multi-replica deployments; the in-process queue and rate-limit maps are not distributed.
- [ ] Check current NASA and ISRIC endpoint policy, availability, and required attribution before launch. Imagery, event context, and the user-triggered ICASA export still call browser-side NASA services outside the Node upstream gate.
- [ ] Do not stress-test public NASA APIs. Use the mocked harness for load and small, controlled live smoke checks only.
- [x] Low-volume direct-service checks confirm POWER Daily plus climatology parsing, the ICASA export, GIBS date-catalog parsing, CMR NISAR/ECOSTRESS/HLS metadata, HLS ImageServer time extents, EONET's valid empty-result path, and test-origin CORS headers. Details and the date-specific Iowa test point are recorded in NASA_LIVE_SMOKE_2026-10-01.md.
- [x] NASA CMR browser and server queries identify the FieldShift client with a stable `Client-Id`; regression checks cover all CMR call sites. NASA's official API docs support this header for client monitoring.
- [x] The app and evidence exports identify NASA as the data source without implying endorsement; the SoilGrids card/export identify ISRIC's CC BY 4.0 license. Before presenting, verify and add the current NASA POWER API service version and actual access date as described in NASA_DATA_ATTRIBUTION.md.
- [x] Single-tile live smoke checks returned HTTP 200 and expected image MIME for all nine GIBS WMTS layers, the VIIRS fire WMS, and the LST legend. This confirms service responses only; small/transparent no-data tiles and in-browser map rendering still need review.
- [ ] Review map rendering and actual GeoJSON/brief downloads in the selected browser/origin, plus optional advisor behavior if enabled. Confirm unavailable/partial/stale states remain visibly distinct; HLS samples and the Iowa point are API smoke evidence, not current crop status or an actual farm sample.

## Release gate

- [ ] Run tests against the selected staging platform and multiple replicas if used.
- [ ] Confirm secrets, CORS/origin behavior, reverse-proxy client identity, rate limits, logs, and rollback procedure.
- [ ] Save and independently verify a portable checkpoint of the final release candidate before publishing.

## NASA Space Apps submission materials

These items apply to publishing/submitting this project for Space Apps; they do not change local runtime behavior. NASA's [2026 Participant Terms](https://www.spaceappschallenge.org/legal/) require original challenge content to be freely available or OSI-licensed, non-NASA solution materials to be freely/publicly available or OSI-licensed, applicable licenses to be documented, and every source to be cited.

- [ ] Confirm the selected Local Event permits reuse of this pre-event codebase; current local-event instructions are not universal.
- [ ] Obtain the copyright owners' license choice and document it in a root `LICENSE`; none is currently present.
- [ ] Re-run the dependency license inventory from a clean frozen install and review all runtime, build, bundled, data, font, icon, and tile materials. The current package-manager metadata snapshot is [third-party-license-inventory-2026-10-07.json](../governance/third-party-license-inventory-2026-10-07.json); this workspace passed a frozen-lockfile install, but it does not replace a clean-copy or license-text/provenance review.
- [x] Remove `react-leaflet` / `@react-leaflet/core` from the dependency tree and preserve the current map workflow on direct Leaflet. Build, functional, and browser checks passed; see the [map validation report](../validation/NATIVE_LEAFLET_MAP_VALIDATION_2026-10-07.md). Full third-party license and asset clearance remains a separate open gate.
- [ ] Include third-party license notices and source citations in the submitted documentation.

See the [7 October license source recheck](../governance/NASA_SUBMISSION_LICENSE_RECHECK_2026-10-07.md), [current package inventory](../governance/third-party-license-inventory-2026-10-07.json), and [map validation report](../validation/NATIVE_LEAFLET_MAP_VALIDATION_2026-10-07.md) for evidence and scope limits.
