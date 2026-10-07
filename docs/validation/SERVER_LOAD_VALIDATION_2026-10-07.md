# Server capacity and mocked-load validation — 7 October 2026

The latest `pnpm run test:load` run used the local Windows workstation. NASA and OpenAI fetches were mocked; no generated load was sent to public services. Machine-readable measurements are in [`results/load-test-2026-10-07.json`](results/load-test-2026-10-07.json).

## Request results

- 1,000 distinct NASA POWER history-handler requests returned HTTP 200 in 1,397 ms. Mock upstream concurrency peaked at five, matching the configured POWER provider cap.
- The production HTTP router handled 1,000 simultaneous same-key history requests with HTTP 200 in 870 ms and one mocked upstream read. A separate 1,000-request current-climate burst returned HTTP 200 for every request and shared two mocked reads (daily and climatology). The router observed up to 128 concurrent inbound requests.
- From one synthetic client address, 1,000 unique-coordinate requests produced 29 HTTP 200 and 971 expected HTTP 429 responses in 122 ms; only the 29 admitted requests reached mocked upstreams.
- An isolated production server child completed a 1,000-request same-key history burst in 315 ms with one upstream read. A subsequent 1,000-unique-coordinate burst using synthetic trusted-proxy addresses returned HTTP 200 for all requests in 3,946 ms. It made 2,000 mocked POWER reads and peaked at five active provider requests. This does not validate a real proxy or deployment edge.
- Mocked 503 outage batches sent 1,000 requests to each of SoilGrids, HLS point, HLS field, and NEX. SoilGrids returned 694 HTTP 502 and 306 HTTP 503 responses; HLS point and field each returned 520 HTTP 502 and 480 HTTP 503 responses. Each of those three routes made 2,080 mocked calls. NEX returned HTTP 502 for all 1,000 requests and made two mocked calls. Peak mocked upstream concurrency was 32. Requests drained without an unbounded queue.
- 10,000 synthetic rate-limit keys retained 256 entries. An isolated gate capped at two active and three queued requests rejected 15 excess reads with HTTP 503 and `Retry-After: 2`; an aborted queued request was removed. Streaming response draining and cancellation, plus oversized-body rejection, also passed.

## Process memory

- The isolated production server child started at 47,656,960 bytes RSS and peaked at 231,833,600 bytes (about 221.1 MiB) RSS and 76,087,880 bytes (about 72.6 MiB) V8 heap during its two 1,000-request mocked batches. It ended at 216,391,680 bytes RSS (about 206.4 MiB) and 10,633,832 bytes V8 heap (about 10.1 MiB).
- The parent load-test process peaked at 326,254,592 bytes RSS (about 311.1 MiB) and 164,375,368 bytes V8 heap (about 156.7 MiB). It contains the production router, synthetic clients, and mocked response batches, so this is not the isolated server measurement.

These are single-process local samples, not browser RAM, a whole-container budget, or hosting-capacity guarantees. Upstream concurrency, queue, and rate-limit settings apply per Node process. Multi-replica deployment still needs platform-wide controls and staging measurements. Public NASA services must not be used for load tests.
